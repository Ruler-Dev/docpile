#!/usr/bin/env node

import { Command } from "commander";
import { resolve } from "node:path";
import { existsSync } from "node:fs";

import { loadConfig, createDefaultConfig, setConfigPath, getConfigPath } from "./config/loader.js";
import { initDb, closeDb } from "./db/client.js";
import { runMigrations } from "./db/migrate.js";
import { startStdioServer, startHttpServer } from "./server.js";
import { startScheduler } from "./scheduler/cron.js";
import { indexLibrary } from "./pipeline/indexer.js";
import { logger } from "./utils/logger.js";

const program = new Command();

program
  .name("docpile")
  .description("Self-hosted documentation MCP server")
  .version("0.1.0");

function bootstrap(configDir?: string): void {
  if (configDir) {
    setConfigPath(resolve(configDir, "docpile.config.json"));
  }
  const config = loadConfig();
  const dbPath = resolve(
    configDir || process.cwd(),
    config.settings.dbPath
  );
  initDb(dbPath);
  runMigrations();
}

program
  .command("init")
  .description("Initialize docpile: create config and database")
  .action(() => {
    const configPath = getConfigPath();
    if (existsSync(configPath)) {
      console.log(`Config already exists at ${configPath}`);
    } else {
      createDefaultConfig();
      console.log(`Created config at ${configPath}`);
    }

    const config = loadConfig();
    const dbPath = resolve(process.cwd(), config.settings.dbPath);
    initDb(dbPath);
    runMigrations();
    closeDb();

    console.log(`Database initialized at ${dbPath}`);
    console.log("docpile is ready. Use 'docpile add <slug>' to add libraries.");
  });

program
  .command("start")
  .description("Start MCP server (stdio transport)")
  .action(async () => {
    bootstrap();
    const config = loadConfig();
    startScheduler(config.settings.updateIntervalHours);
    await startStdioServer();
  });

program
  .command("serve")
  .description("Start HTTP MCP server")
  .action(async () => {
    bootstrap();
    const config = loadConfig();
    startScheduler(config.settings.updateIntervalHours);
    await startHttpServer(config.settings.httpPort);
  });

program
  .command("update [library]")
  .description("Update documentation (all libraries or a specific one)")
  .action(async (library?: string) => {
    bootstrap();
    const config = loadConfig();

    if (library) {
      try {
        const count = await indexLibrary(library);
        console.log(`Updated ${library}: ${count} chunks indexed`);
      } catch (err) {
        console.error(`Failed to update ${library}: ${err}`);
        process.exit(1);
      }
    } else {
      const { getDb } = await import("./db/client.js");
      const { libraries } = await import("./db/schema.js");
      const db = getDb();
      const allLibs = db.select().from(libraries).all();

      for (const lib of allLibs) {
        try {
          const count = await indexLibrary(lib.slug);
          console.log(`Updated ${lib.name}: ${count} chunks`);
        } catch (err) {
          console.error(`Failed to update ${lib.name}: ${err}`);
        }
      }
    }

    closeDb();
  });

program
  .command("add <slug>")
  .description("Add a library to track")
  .option("-n, --name <name>", "Display name")
  .option("-u, --doc-url <url>", "Documentation URL for scraping")
  .option("-v, --version <version>", "Version to track")
  .action(async (slug: string, opts: { name?: string; docUrl?: string; version?: string }) => {
    bootstrap();
    const { getDb } = await import("./db/client.js");
    const { libraries } = await import("./db/schema.js");
    const { eq } = await import("drizzle-orm");
    const db = getDb();

    const existing = db.select().from(libraries).where(eq(libraries.slug, slug)).get();
    if (existing) {
      console.log(`Library "${slug}" already exists.`);
      closeDb();
      return;
    }

    const name = opts.name || slug.split("/").pop() || slug;

    db.insert(libraries)
      .values({
        name,
        slug,
        version: opts.version ?? null,
        docUrl: opts.docUrl ?? null,
        status: "pending",
      })
      .run();

    console.log(`Added ${name} (${slug}). Run 'docpile update ${slug}' to fetch docs.`);

    // Update config
    const { loadConfig: lc, saveConfig: sc } = await import("./config/loader.js");
    const config = lc();
    if (!config.libraries.some((l) => l.slug === slug)) {
      config.libraries.push({ name, slug, version: opts.version, docUrl: opts.docUrl });
      sc(config);
    }

    closeDb();
  });

program
  .command("remove <slug>")
  .description("Remove a library and its cached documentation")
  .action(async (slug: string) => {
    bootstrap();
    const { getDb } = await import("./db/client.js");
    const { libraries } = await import("./db/schema.js");
    const { eq, like, or } = await import("drizzle-orm");
    const db = getDb();

    const lib = db
      .select()
      .from(libraries)
      .where(or(eq(libraries.slug, slug), like(libraries.slug, `%${slug}%`)))
      .get();

    if (!lib) {
      console.log(`Library "${slug}" not found.`);
      closeDb();
      return;
    }

    db.delete(libraries).where(eq(libraries.id, lib.id)).run();

    const { loadConfig: lc, saveConfig: sc } = await import("./config/loader.js");
    const config = lc();
    config.libraries = config.libraries.filter((l) => l.slug !== lib.slug);
    sc(config);

    console.log(`Removed ${lib.name} (${lib.slug}) and all cached docs.`);
    closeDb();
  });

program
  .command("list")
  .description("List all tracked libraries")
  .action(async () => {
    bootstrap();
    const { getDb } = await import("./db/client.js");
    const { getRawDb } = await import("./db/client.js");
    const { libraries } = await import("./db/schema.js");
    const db = getDb();
    const rawDb = getRawDb();

    const allLibs = db.select().from(libraries).all();

    if (allLibs.length === 0) {
      console.log("No libraries tracked. Use 'docpile add <slug>' to add one.");
      closeDb();
      return;
    }

    console.log("\n  Libraries:\n");
    for (const lib of allLibs) {
      const chunkCount = rawDb
        .prepare("SELECT COUNT(*) as count FROM chunks WHERE library_id = ?")
        .get(lib.id) as { count: number };

      const updated = lib.lastUpdated
        ? new Date(lib.lastUpdated as unknown as number).toLocaleDateString()
        : "never";

      console.log(
        `  ${lib.name.padEnd(20)} ${lib.slug.padEnd(30)} ${lib.status.padEnd(10)} ${String(chunkCount.count).padEnd(8)} chunks  updated: ${updated}`
      );
    }
    console.log();
    closeDb();
  });

program.parse();

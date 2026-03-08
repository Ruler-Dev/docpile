import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb } from "../db/client.js";
import { libraries } from "../db/schema.js";
import { loadConfig, saveConfig } from "../config/loader.js";
import { indexLibrary } from "../pipeline/indexer.js";
import { logger } from "../utils/logger.js";

export const addLibrarySchema = z.object({
  name: z.string().min(1).describe("Library display name (e.g. 'React')"),
  slug: z.string().min(1).describe("Library slug (e.g. 'facebook/react')"),
  version: z.string().optional().describe("Version to track"),
  docUrl: z.string().url().optional().describe("Documentation URL for direct scraping fallback"),
});

export async function addLibrary(input: z.infer<typeof addLibrarySchema>) {
  const db = getDb();

  // Check if already exists
  const existing = db
    .select()
    .from(libraries)
    .where(eq(libraries.slug, input.slug))
    .get();

  if (existing) {
    return {
      content: [
        {
          type: "text" as const,
          text: `Library "${input.slug}" already exists (status: ${existing.status}).`,
        },
      ],
    };
  }

  // Insert into DB
  db.insert(libraries)
    .values({
      name: input.name,
      slug: input.slug,
      version: input.version ?? null,
      docUrl: input.docUrl ?? null,
      status: "pending",
    })
    .run();

  // Update config file
  const config = loadConfig();
  if (!config.libraries.some((l) => l.slug === input.slug)) {
    config.libraries.push({
      name: input.name,
      slug: input.slug,
      version: input.version,
      docUrl: input.docUrl,
    });
    saveConfig(config);
  }

  // Trigger async sync
  indexLibrary(input.slug).catch((err) => {
    logger.error("Initial sync failed", { slug: input.slug, error: String(err) });
  });

  return {
    content: [
      {
        type: "text" as const,
        text: `Library "${input.name}" (${input.slug}) added. Initial sync started in background.`,
      },
    ],
  };
}

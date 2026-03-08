import { getDb, getRawDb } from "../db/client.js";
import { libraries } from "../db/schema.js";

export async function listLibraries() {
  const db = getDb();
  const rawDb = getRawDb();

  const allLibs = db.select().from(libraries).all();

  if (allLibs.length === 0) {
    return {
      content: [
        {
          type: "text" as const,
          text: "No libraries tracked. Use add_library to add one.",
        },
      ],
    };
  }

  const rows = allLibs.map((lib) => {
    const chunkCount = rawDb
      .prepare("SELECT COUNT(*) as count FROM chunks WHERE library_id = ?")
      .get(lib.id) as { count: number };

    return {
      name: lib.name,
      slug: lib.slug,
      type: lib.type,
      version: lib.version ?? "-",
      source: lib.source ?? "-",
      status: lib.status,
      chunks: chunkCount.count,
      lastUpdated: lib.lastUpdated
        ? new Date(lib.lastUpdated as unknown as number).toISOString()
        : "never",
    };
  });

  const header = `| Name | Slug | Type | Version | Source | Status | Chunks | Last Updated |`;
  const sep = `|------|------|------|---------|--------|--------|--------|--------------|`;
  const lines = rows.map(
    (r) =>
      `| ${r.name} | ${r.slug} | ${r.type} | ${r.version} | ${r.source} | ${r.status} | ${r.chunks} | ${r.lastUpdated} |`
  );

  return {
    content: [
      {
        type: "text" as const,
        text: [header, sep, ...lines].join("\n"),
      },
    ],
  };
}

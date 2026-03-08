import { z } from "zod";
import { eq, and } from "drizzle-orm";
import { getDb, getRawDb } from "../db/client.js";
import { libraries } from "../db/schema.js";
import { buildFtsQuery, BM25_WEIGHTS_LIBS } from "../pipeline/query-builder.js";

const ALL_DOMAINS = [
  "library", "architecture", "security", "devops", "sysdesign",
  "datascience", "algorithms", "gamedev", "embedded", "reference", "standards",
] as const;

export const searchSchema = z.object({
  query: z.string().min(1).describe("Search query for library, tool, or knowledge source"),
  domain: z
    .enum(ALL_DOMAINS)
    .optional()
    .describe("Optional domain filter. Omit to search all libraries. Use 'security' for pentesting tools, 'devops' for CI/CD/infra, etc."),
});

interface ScoredResult {
  name: string;
  slug: string;
  version?: string | null;
  category?: string | null;
  status: string;
  source: "local";
  chunks?: number;
  score: number;
}

export async function search(input: z.infer<typeof searchSchema>) {
  const db = getDb();
  const rawDb = getRawDb();
  const queryLower = input.query.toLowerCase();
  const plan = buildFtsQuery(input.query);

  const scored: ScoredResult[] = [];

  // Build type filter condition
  const typeFilter = input.domain ? `AND l.type = ?` : "";
  const typeParams = input.domain ? [input.domain] : [];

  // FTS5 search on libraries_fts (try phrase -> conjunction -> disjunction)
  const ftsSql = `
    SELECT l.id, l.name, l.slug, l.version, l.category, l.status, l.type,
           ${BM25_WEIGHTS_LIBS} as bm25_score,
           (SELECT COUNT(*) FROM chunks WHERE library_id = l.id) as chunk_count
    FROM libraries_fts
    JOIN libraries l ON l.id = libraries_fts.rowid
    WHERE libraries_fts MATCH ?
      ${typeFilter}
    ORDER BY ${BM25_WEIGHTS_LIBS}
    LIMIT 30
  `;

  type FtsRow = {
    id: number; name: string; slug: string; version: string | null;
    category: string | null; status: string; type: string;
    bm25_score: number; chunk_count: number;
  };

  // Try tiered search
  let ftsResults: FtsRow[] = [];
  const stmt = rawDb.prepare(ftsSql);
  const queries = [plan.phrase, plan.conjunction, plan.disjunction].filter(Boolean);
  for (const q of queries) {
    if (!q) continue;
    ftsResults = stmt.all(q, ...typeParams) as FtsRow[];
    if (ftsResults.length > 0) break;
  }

  const seenSlugs = new Set<string>();

  for (const r of ftsResults) {
    seenSlugs.add(r.slug);
    let score = Math.abs(r.bm25_score) * 10;

    // Exact slug match
    if (r.slug.toLowerCase() === queryLower || r.slug.toLowerCase().endsWith(`/${queryLower}`)) {
      score += 100;
    }
    // Exact name match (case-insensitive)
    if (r.name.toLowerCase() === queryLower) {
      score += 80;
    }
    // Name starts with query
    if (r.name.toLowerCase().startsWith(queryLower)) {
      score += 50;
    }

    scored.push({
      name: r.name,
      slug: r.slug,
      version: r.version,
      category: r.category,
      status: r.status,
      source: "local",
      chunks: r.chunk_count,
      score,
    });
  }

  // Sort by score, take top 10
  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, 10);

  if (top.length === 0) {
    return {
      content: [
        {
          type: "text" as const,
          text: `No results found for "${input.query}"${input.domain ? ` in domain "${input.domain}"` : ""}. Try a different search term or use add_library to add a new source.`,
        },
      ],
    };
  }

  // Strip internal score from output
  const results = top.map(({ score, ...rest }) => rest);

  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(results, null, 2),
      },
    ],
  };
}

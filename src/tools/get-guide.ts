import { z } from "zod";
import { eq, and } from "drizzle-orm";
import { getDb, getRawDb } from "../db/client.js";
import { libraries } from "../db/schema.js";
import { rerankChunks, selectDiverseChunks, type RankableChunk } from "../pipeline/reranker.js";
import { buildFtsQuery, BM25_WEIGHTS, tieredFtsSearch } from "../pipeline/query-builder.js";

const GUIDE_DOMAINS = [
  "architecture", "security", "devops", "sysdesign", "datascience",
  "algorithms", "gamedev", "embedded", "reference", "standards",
] as const;

export const getGuideSchema = z.object({
  scenario: z.string().min(1).describe("Scenario or topic to search across ALL sources in the domain (e.g. 'SOLID principles', 'SQL injection', 'load balancing')"),
  domain: z
    .enum(GUIDE_DOMAINS)
    .describe("Domain to search: architecture, security, devops, sysdesign, datascience, algorithms, gamedev, embedded, reference, standards"),
  tokens: z.number().int().positive().default(8000).describe("Max tokens budget for response"),
});

export async function getGuide(input: z.infer<typeof getGuideSchema>) {
  const db = getDb();
  const rawDb = getRawDb();

  // Get all library IDs in this domain
  const domainLibs = db
    .select({ id: libraries.id, name: libraries.name })
    .from(libraries)
    .where(eq(libraries.type, input.domain))
    .all();

  if (domainLibs.length === 0) {
    return {
      content: [
        {
          type: "text" as const,
          text: `No ${input.domain} content available. Run the appropriate fetch script to populate the knowledge base.`,
        },
      ],
    };
  }

  const libIds = domainLibs.map((l) => l.id);
  const placeholders = libIds.map(() => "?").join(",");

  const plan = buildFtsQuery(input.scenario);

  type FtsRow = {
    id: number; title: string | null; content: string; code_blocks: string | null;
    source_url: string | null; section: string | null; token_count: number | null;
    library_id: number; bm25_score: number;
  };

  const rawResults = tieredFtsSearch<FtsRow>(
    rawDb,
    `
      SELECT c.id, c.title, c.content, c.code_blocks, c.source_url, c.section, c.token_count,
             c.library_id, ${BM25_WEIGHTS} as bm25_score
      FROM chunks_fts
      JOIN chunks c ON c.id = chunks_fts.rowid
      WHERE chunks_fts MATCH ?
        AND c.library_id IN (${placeholders})
      ORDER BY ${BM25_WEIGHTS}
      LIMIT 100
    `,
    plan,
    libIds
  );

  if (rawResults.length === 0) {
    return {
      content: [
        {
          type: "text" as const,
          text: `No ${input.domain} content found for "${input.scenario}". Try a broader search term.`,
        },
      ],
    };
  }

  // Build library name lookup
  const libNameMap = new Map(domainLibs.map((l) => [l.id, l.name]));

  // Rerank with code boost + source diversity
  const rankable: RankableChunk[] = rawResults.map((r) => ({
    id: r.id,
    title: r.title,
    content: r.content,
    codeBlocks: r.code_blocks,
    sourceUrl: r.source_url,
    section: r.section,
    tokenCount: r.token_count,
    ftsRank: r.bm25_score,
    sourceId: r.library_id,
  }));

  const reranked = rerankChunks(rankable, input.scenario, { boostCode: true });
  const selected = selectDiverseChunks(reranked, input.tokens, { maxPerSource: 5 });

  // Map selected chunks back to their source library
  const sourceLibMap = new Map(rawResults.map((r) => [r.id, r.library_id]));
  const resultLibIds = new Set(
    selected.map((s) => sourceLibMap.get(s.id)).filter((id): id is number => id != null)
  );

  const output = selected.map((chunk) => {
    const libId = sourceLibMap.get(chunk.id);
    const libName = libId ? libNameMap.get(libId) ?? "Unknown" : "Unknown";
    let block = `> **Source: ${libName}**\n\n`;
    if (chunk.title) block += `## ${chunk.title}\n\n`;
    block += chunk.content;
    if (chunk.sourceUrl) block += `\n\n_Link: ${chunk.sourceUrl}_`;
    return block;
  });

  const sourcesUsed = [...resultLibIds]
    .map((id) => libNameMap.get(id))
    .filter(Boolean)
    .join(", ");

  const domainLabel = input.domain.charAt(0).toUpperCase() + input.domain.slice(1);

  return {
    content: [
      {
        type: "text" as const,
        text:
          `# ${domainLabel} Guide — ${input.scenario}\n\n` +
          `_Sources: ${sourcesUsed}_\n\n` +
          output.join("\n\n---\n\n"),
      },
    ],
  };
}

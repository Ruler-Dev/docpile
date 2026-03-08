import { z } from "zod";
import { eq, like, or } from "drizzle-orm";
import { getDb, getRawDb } from "../db/client.js";
import { libraries, chunks } from "../db/schema.js";
import { estimateTokens } from "../pipeline/chunker.js";
import { rerankChunks, selectDiverseChunks, type RankableChunk } from "../pipeline/reranker.js";
import { buildFtsQuery, BM25_WEIGHTS, tieredFtsSearch } from "../pipeline/query-builder.js";

/** Slug prefixes by domain type (used by knowledge/security sources) */
const DOMAIN_PREFIXES: Record<string, string> = {
  security: "_sec/",
  devops: "_ops/",
  sysdesign: "_sd/",
  datascience: "_ds/",
  algorithms: "_algo/",
  gamedev: "_game/",
  embedded: "_hw/",
  reference: "_ref/",
  standards: "_std/",
  architecture: "_arch/",
};

export const getDocsSchema = z.object({
  library: z.string().min(1).describe("Library name or slug"),
  topic: z.string().optional().describe("Specific topic to search for within the library docs"),
  tokens: z.number().int().positive().default(5000).describe("Max tokens budget for response"),
});

export async function getDocs(input: z.infer<typeof getDocsSchema>) {
  const db = getDb();
  const rawDb = getRawDb();

  // Build all possible slug variants for resolution
  const slugVariants = [input.library];
  for (const prefix of Object.values(DOMAIN_PREFIXES)) {
    slugVariants.push(`${prefix}${input.library}`);
  }

  // Resolve library: try exact slug matches first, then fuzzy
  const lib = db
    .select()
    .from(libraries)
    .where(
      or(
        ...slugVariants.map((s) => eq(libraries.slug, s)),
        eq(libraries.name, input.library),
        like(libraries.slug, `%${input.library}%`)
      )
    )
    .get();

  if (!lib) {
    return {
      content: [
        {
          type: "text" as const,
          text: `Library "${input.library}" not found. Use search to find available libraries, or add_library to add a new one.`,
        },
      ],
    };
  }

  if (lib.status === "pending") {
    const chunkCount = rawDb
      .prepare("SELECT COUNT(*) as cnt FROM chunks WHERE library_id = ?")
      .get(lib.id) as { cnt: number };
    if (chunkCount.cnt === 0) {
      return {
        content: [
          {
            type: "text" as const,
            text: `Library "${lib.name}" has no documentation yet. Run update_library to sync it.`,
          },
        ],
      };
    }
  }

  if (input.topic) {
    const plan = buildFtsQuery(input.topic);

    type FtsRow = {
      id: number; title: string | null; content: string; code_blocks: string | null;
      source_url: string | null; section: string | null; token_count: number | null;
      bm25_score: number;
    };

    const rawResults = tieredFtsSearch<FtsRow>(
      rawDb,
      `
        SELECT c.id, c.title, c.content, c.code_blocks, c.source_url, c.section, c.token_count,
               ${BM25_WEIGHTS} as bm25_score
        FROM chunks_fts
        JOIN chunks c ON c.id = chunks_fts.rowid
        WHERE chunks_fts MATCH ?
          AND c.library_id = ?
        ORDER BY ${BM25_WEIGHTS}
        LIMIT 80
      `,
      plan,
      [lib.id]
    );

    if (rawResults.length === 0) {
      return {
        content: [
          {
            type: "text" as const,
            text: `No documentation found for "${input.library}" on topic "${input.topic}". Try a different topic or update the library.`,
          },
        ],
      };
    }

    const rankable: RankableChunk[] = rawResults.map((r) => ({
      id: r.id,
      title: r.title,
      content: r.content,
      codeBlocks: r.code_blocks,
      sourceUrl: r.source_url,
      section: r.section,
      tokenCount: r.token_count,
      ftsRank: r.bm25_score,
    }));

    const reranked = rerankChunks(rankable, input.topic, { libraryName: lib.name });
    const selected = selectDiverseChunks(reranked, input.tokens);

    const output = selected.map((chunk) => {
      let block = "";
      if (chunk.title) block += `## ${chunk.title}\n\n`;
      block += chunk.content;
      if (chunk.sourceUrl) block += `\n\n_Source: ${chunk.sourceUrl}_`;
      return block;
    });

    return {
      content: [
        {
          type: "text" as const,
          text: `# ${lib.name} Documentation — ${input.topic}\n\n` + output.join("\n\n---\n\n"),
        },
      ],
    };
  }

  // No topic: return chunks in document order within budget
  const allChunks = rawDb
    .prepare(
      `
      SELECT id, title, content, code_blocks, source_url, section, token_count
      FROM chunks
      WHERE library_id = ?
      ORDER BY chunk_index
      LIMIT 100
    `
    )
    .all(lib.id) as Array<{
    id: number;
    title: string | null;
    content: string;
    code_blocks: string | null;
    source_url: string | null;
    section: string | null;
    token_count: number | null;
  }>;

  if (allChunks.length === 0) {
    return {
      content: [
        {
          type: "text" as const,
          text: `No documentation found for "${input.library}". Try updating the library.`,
        },
      ],
    };
  }

  let usedTokens = 0;
  const output: string[] = [];

  for (const row of allChunks) {
    const tokens = row.token_count ?? estimateTokens(row.content);
    if (usedTokens + tokens > input.tokens && output.length > 0) break;

    let block = "";
    if (row.title) block += `## ${row.title}\n\n`;
    block += row.content;
    if (row.source_url) block += `\n\n_Source: ${row.source_url}_`;

    output.push(block);
    usedTokens += tokens;
  }

  return {
    content: [
      {
        type: "text" as const,
        text: `# ${lib.name} Documentation\n\n` + output.join("\n\n---\n\n"),
      },
    ],
  };
}

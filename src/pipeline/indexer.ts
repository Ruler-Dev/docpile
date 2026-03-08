import { eq } from "drizzle-orm";
import { getDb, getRawDb } from "../db/client.js";
import { libraries, chunks } from "../db/schema.js";
import { fetchLibraryDocs } from "../fetchers/orchestrator.js";
import { chunkDocument } from "./chunker.js";
import { processChunks } from "./processor.js";
import { loadConfig } from "../config/loader.js";
import { logger } from "../utils/logger.js";
import type { FetchedDoc } from "../fetchers/types.js";
import type { DocChunk } from "./chunker.js";

export async function indexLibrary(librarySlug: string): Promise<number> {
  const db = getDb();
  const config = loadConfig();

  // Find library in DB
  const lib = db
    .select()
    .from(libraries)
    .where(eq(libraries.slug, librarySlug))
    .get();

  if (!lib) {
    throw new Error(`Library ${librarySlug} not found in database`);
  }

  logger.info("Starting indexing", { library: librarySlug });

  // Update status to pending
  db.update(libraries)
    .set({ status: "pending" })
    .where(eq(libraries.id, lib.id))
    .run();

  try {
    // Fetch docs
    const result = await fetchLibraryDocs(
      lib.slug,
      lib.docUrl ?? undefined
    );

    // Chunk and process
    const maxChunkTokens = config.settings.maxChunkTokens;
    const allChunks: DocChunk[] = [];
    for (const doc of result.docs) {
      const docChunks = chunkDocument(doc, maxChunkTokens);
      allChunks.push(...processChunks(docChunks));
    }

    // Store in DB (transaction for atomicity)
    const rawDb = getRawDb();
    const insertChunks = rawDb.transaction(() => {
      // Delete old chunks
      db.delete(chunks).where(eq(chunks.libraryId, lib.id)).run();

      // Insert new chunks
      for (const chunk of allChunks) {
        db.insert(chunks)
          .values({
            libraryId: lib.id,
            title: chunk.title,
            content: chunk.content,
            codeBlocks: JSON.stringify(chunk.codeBlocks),
            sourceUrl: chunk.sourceUrl,
            section: chunk.section,
            tokenCount: chunk.tokenCount,
            chunkIndex: chunk.chunkIndex,
          })
          .run();
      }

      // Update library metadata
      db.update(libraries)
        .set({
          source: result.source,
          status: "synced",
          lastUpdated: new Date(),
        })
        .where(eq(libraries.id, lib.id))
        .run();
    });

    insertChunks();

    logger.info("Indexing complete", {
      library: librarySlug,
      chunks: allChunks.length,
      source: result.source,
    });

    return allChunks.length;
  } catch (err) {
    db.update(libraries)
      .set({ status: "error" })
      .where(eq(libraries.id, lib.id))
      .run();

    logger.error("Indexing failed", { library: librarySlug, error: String(err) });
    throw err;
  }
}

/** Index docs from pre-fetched content (for seed/bundle loading) */
export function indexFromDocs(
  libraryId: number,
  docs: FetchedDoc[],
  source: "scraped" | "github",
  maxChunkTokens = 1500
): number {
  const db = getDb();
  const rawDb = getRawDb();

  const allChunks: DocChunk[] = [];
  for (const doc of docs) {
    const docChunks = chunkDocument(doc, maxChunkTokens);
    allChunks.push(...processChunks(docChunks));
  }

  const insertChunks = rawDb.transaction(() => {
    db.delete(chunks).where(eq(chunks.libraryId, libraryId)).run();

    for (const chunk of allChunks) {
      db.insert(chunks)
        .values({
          libraryId,
          title: chunk.title,
          content: chunk.content,
          codeBlocks: JSON.stringify(chunk.codeBlocks),
          sourceUrl: chunk.sourceUrl,
          section: chunk.section,
          tokenCount: chunk.tokenCount,
          chunkIndex: chunk.chunkIndex,
        })
        .run();
    }

    db.update(libraries)
      .set({ source, status: "synced", lastUpdated: new Date() })
      .where(eq(libraries.id, libraryId))
      .run();
  });

  insertChunks();
  return allChunks.length;
}

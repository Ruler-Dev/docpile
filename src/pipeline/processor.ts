import type { DocChunk } from "./chunker.js";

/** Normalize markdown content: clean extra whitespace, fix common issues */
export function processChunk(chunk: DocChunk): DocChunk {
  let content = chunk.content;

  // Normalize line endings
  content = content.replace(/\r\n/g, "\n");

  // Remove excessive blank lines (more than 2 consecutive)
  content = content.replace(/\n{4,}/g, "\n\n\n");

  // Remove trailing whitespace on lines
  content = content.replace(/[ \t]+$/gm, "");

  // Normalize heading spacing
  content = content.replace(/^(#{1,6})\s*(.+)/gm, "$1 $2");

  return {
    ...chunk,
    content: content.trim(),
  };
}

/** Process an array of chunks */
export function processChunks(chunks: DocChunk[]): DocChunk[] {
  return chunks.map(processChunk).filter((c) => c.content.length > 0);
}

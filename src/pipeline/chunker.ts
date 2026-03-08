import type { FetchedDoc } from "../fetchers/types.js";

export interface DocChunk {
  title: string;
  content: string;
  codeBlocks: string[];
  sourceUrl?: string;
  section?: string;
  tokenCount: number;
  chunkIndex: number;
}

/** Rough token estimate: ~4 chars per token */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

const CODE_BLOCK_RE = /```[\s\S]*?```/g;

function extractCodeBlocks(content: string): string[] {
  return content.match(CODE_BLOCK_RE) ?? [];
}

export function chunkDocument(doc: FetchedDoc, maxChunkTokens = 1500): DocChunk[] {
  const chunks: DocChunk[] = [];
  let chunkIndex = 0;

  // Split by headings (## and ###)
  const sections = doc.content.split(/(?=^#{2,3}\s)/m);

  let parentHeading = doc.title;

  for (const section of sections) {
    if (!section.trim()) continue;

    // Extract heading from section
    const headingMatch = section.match(/^(#{2,3})\s+(.+)/m);
    const sectionTitle = headingMatch ? headingMatch[2].trim() : parentHeading;

    if (headingMatch && headingMatch[1] === "##") {
      parentHeading = sectionTitle;
    }

    const tokens = estimateTokens(section);

    if (tokens <= maxChunkTokens) {
      chunks.push({
        title: sectionTitle,
        content: section.trim(),
        codeBlocks: extractCodeBlocks(section),
        sourceUrl: doc.sourceUrl,
        section: parentHeading,
        tokenCount: tokens,
        chunkIndex: chunkIndex++,
      });
      continue;
    }

    // Section too large — split by paragraphs, preserving code blocks
    const paragraphs = splitPreservingCodeBlocks(section);
    let buffer = "";
    let bufferTitle = sectionTitle;

    for (const para of paragraphs) {
      const combined = buffer ? buffer + "\n\n" + para : para;
      if (estimateTokens(combined) <= maxChunkTokens) {
        buffer = combined;
        continue;
      }

      // Flush buffer
      if (buffer.trim()) {
        chunks.push({
          title: bufferTitle,
          content: buffer.trim(),
          codeBlocks: extractCodeBlocks(buffer),
          sourceUrl: doc.sourceUrl,
          section: parentHeading,
          tokenCount: estimateTokens(buffer),
          chunkIndex: chunkIndex++,
        });
      }
      buffer = para;
      bufferTitle = sectionTitle;
    }

    // Flush remaining buffer
    if (buffer.trim()) {
      chunks.push({
        title: bufferTitle,
        content: buffer.trim(),
        codeBlocks: extractCodeBlocks(buffer),
        sourceUrl: doc.sourceUrl,
        section: parentHeading,
        tokenCount: estimateTokens(buffer),
        chunkIndex: chunkIndex++,
      });
    }
  }

  // If no sections were found, create a single chunk
  if (chunks.length === 0 && doc.content.trim()) {
    chunks.push({
      title: doc.title,
      content: doc.content.trim(),
      codeBlocks: extractCodeBlocks(doc.content),
      sourceUrl: doc.sourceUrl,
      section: doc.section,
      tokenCount: estimateTokens(doc.content),
      chunkIndex: 0,
    });
  }

  return chunks;
}

/** Split text by paragraphs but never break inside a code block */
function splitPreservingCodeBlocks(text: string): string[] {
  const parts: string[] = [];
  let current = "";

  const lines = text.split("\n");
  let inCodeBlock = false;

  for (const line of lines) {
    if (line.startsWith("```")) {
      inCodeBlock = !inCodeBlock;
    }

    if (!inCodeBlock && line.trim() === "" && current.trim()) {
      parts.push(current.trim());
      current = "";
    } else {
      current += (current ? "\n" : "") + line;
    }
  }

  if (current.trim()) {
    parts.push(current.trim());
  }

  return parts;
}

/**
 * AI-style re-ranking for search results.
 * Combines multiple signals to deliver the best snippets in one call.
 *
 * Signals:
 * - BM25 score from FTS5 (primary)
 * - Title relevance boost (exact/partial match)
 * - Code block density (prioritize examples)
 * - Section heading match
 * - Content freshness (recency of source)
 * - Snippet quality (length, structure)
 * - Term importance weighting (deprioritize library name terms)
 * - First-occurrence position boost
 */

export interface RankableChunk {
  id: number;
  title: string | null;
  content: string;
  codeBlocks: string | null;
  sourceUrl: string | null;
  section: string | null;
  tokenCount: number | null;
  ftsRank: number; // BM25 rank from FTS5 (negative, lower = better)
  sourceId?: number; // library_id for cross-source diversity
}

export interface RankedChunk extends RankableChunk {
  finalScore: number;
}

export function rerankChunks(
  chunks: RankableChunk[],
  query: string,
  options: { boostCode?: boolean; boostExact?: boolean; libraryName?: string } = {}
): RankedChunk[] {
  const { boostCode = true, boostExact = true, libraryName } = options;
  const queryLower = query.toLowerCase();
  let queryTerms = queryLower.split(/\s+/).filter(Boolean);

  // Term importance: compute weights per term
  const libNameTerms = new Set(
    libraryName ? libraryName.toLowerCase().split(/[\s/\-_]+/).filter(Boolean) : []
  );
  const termWeights = queryTerms.map((t) => (libNameTerms.has(t) ? 0.2 : 1.0));

  return chunks
    .map((chunk) => {
      let score = 0;

      // 1. BM25 score (normalized, FTS5 rank is negative — more negative = better match)
      score += Math.abs(chunk.ftsRank) * 10;

      // 2. Title relevance
      if (chunk.title) {
        const titleLower = chunk.title.toLowerCase();
        if (boostExact && titleLower === queryLower) {
          score += 50; // Exact title match
        } else if (titleLower.includes(queryLower)) {
          score += 30; // Query in title
        } else {
          // Weighted partial term matches in title
          for (let i = 0; i < queryTerms.length; i++) {
            if (titleLower.includes(queryTerms[i])) {
              score += 10 * termWeights[i];
            }
          }
        }
      }

      // 3. Section heading match
      if (chunk.section) {
        const sectionLower = chunk.section.toLowerCase();
        if (sectionLower.includes(queryLower)) {
          score += 15;
        } else {
          for (let i = 0; i < queryTerms.length; i++) {
            if (sectionLower.includes(queryTerms[i])) {
              score += 5 * termWeights[i];
            }
          }
        }
      }

      // 4. Code block density boost
      if (boostCode) {
        const codeBlocks = chunk.codeBlocks ? JSON.parse(chunk.codeBlocks) as string[] : [];
        if (codeBlocks.length > 0) {
          score += Math.min(codeBlocks.length * 8, 30); // Up to 30pts for code examples
        }
        // Also check inline code in content
        const inlineCodeCount = (chunk.content.match(/`[^`]+`/g) ?? []).length;
        score += Math.min(inlineCodeCount * 2, 10);
      }

      // 5. Content quality signals
      const contentLen = chunk.content.length;
      if (contentLen > 200 && contentLen < 3000) {
        score += 5; // Prefer medium-length chunks (not too short, not too long)
      }

      // Presence of structured content (lists, headers) indicates quality
      if (chunk.content.includes("- ") || chunk.content.includes("1. ")) {
        score += 3;
      }

      // 6. Query term density in content (weighted)
      const contentLower = chunk.content.toLowerCase();
      let weightedHits = 0;
      let totalWeight = 0;
      for (let i = 0; i < queryTerms.length; i++) {
        totalWeight += termWeights[i];
        if (contentLower.includes(queryTerms[i])) {
          weightedHits += termWeights[i];
        }
      }
      score += (weightedHits / Math.max(totalWeight, 1)) * 15;

      // 7. First-occurrence position boost: up to 10pts when query terms appear in first 200 chars
      const contentStart = contentLower.slice(0, 200);
      let earlyHits = 0;
      for (let i = 0; i < queryTerms.length; i++) {
        if (contentStart.includes(queryTerms[i])) {
          earlyHits += termWeights[i];
        }
      }
      score += Math.min((earlyHits / Math.max(totalWeight, 1)) * 10, 10);

      return { ...chunk, finalScore: score };
    })
    .sort((a, b) => b.finalScore - a.finalScore);
}

/**
 * Select the best chunks within a token budget, using diversity selection
 * to avoid returning too many chunks from the same section or source.
 */
export function selectDiverseChunks(
  ranked: RankedChunk[],
  tokenBudget: number,
  options: { maxPerSource?: number } = {}
): RankedChunk[] {
  const { maxPerSource } = options;
  const selected: RankedChunk[] = [];
  const sectionCounts = new Map<string, number>();
  const sourceCounts = new Map<number, number>();
  let usedTokens = 0;
  const MAX_PER_SECTION = 3;

  for (const chunk of ranked) {
    const tokens = chunk.tokenCount ?? Math.ceil(chunk.content.length / 4);
    if (usedTokens + tokens > tokenBudget && selected.length > 0) break;

    // Diversity: limit chunks from same section
    const section = chunk.section ?? "__none__";
    const count = sectionCounts.get(section) ?? 0;
    if (count >= MAX_PER_SECTION) continue;

    // Cross-source diversity: limit chunks from same library
    if (maxPerSource != null && chunk.sourceId != null) {
      const srcCount = sourceCounts.get(chunk.sourceId) ?? 0;
      if (srcCount >= maxPerSource) continue;
      sourceCounts.set(chunk.sourceId, srcCount + 1);
    }

    selected.push(chunk);
    usedTokens += tokens;
    sectionCounts.set(section, count + 1);
  }

  return selected;
}

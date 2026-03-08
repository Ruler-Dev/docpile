/**
 * Shared FTS5 query builder with tiered strategy.
 *
 * Callers try phrase first, fall back to conjunction, then disjunction if zero results.
 */

import { expandSynonyms } from "./synonyms.js";

const STOP_WORDS = new Set([
  "how", "to", "the", "a", "in", "with", "for", "do", "i",
  "is", "it", "of", "on", "can", "using", "and", "or", "not",
  "be", "are", "was", "were", "been", "being", "have", "has",
  "had", "does", "did", "will", "would", "could", "should",
  "may", "might", "shall", "this", "that", "these", "those",
  "what", "which", "who", "whom", "where", "when", "why",
  "an", "at", "by", "from", "about", "into", "through",
  "my", "your", "its", "our", "their", "me", "him", "her", "us", "them",
]);

export interface FtsQueryPlan {
  phrase: string | null;    // "react hooks" (quoted FTS5 phrase)
  conjunction: string;      // react hooks (implicit AND)
  disjunction: string;      // react OR hooks
}

/**
 * Build an FTS5 query plan from raw user input.
 */
export function buildFtsQuery(input: string): FtsQueryPlan {
  const cleaned = input
    .replace(/[^\w\s]/g, " ")
    .trim()
    .toLowerCase();

  const terms = cleaned
    .split(/\s+/)
    .filter(Boolean)
    .filter((t) => !STOP_WORDS.has(t));

  // If all terms were stop words, use original cleaned tokens
  const finalTerms = terms.length > 0
    ? terms
    : cleaned.split(/\s+/).filter(Boolean);

  if (finalTerms.length === 0) {
    return { phrase: null, conjunction: "", disjunction: "" };
  }

  if (finalTerms.length === 1) {
    return {
      phrase: null,
      conjunction: finalTerms[0],
      disjunction: finalTerms[0],
    };
  }

  // Expand synonyms only for the disjunction (broadest) variant
  const expanded = expandSynonyms(finalTerms);
  const extraTerms = expanded.filter((t) => !finalTerms.includes(t));

  return {
    phrase: `"${finalTerms.join(" ")}"`,
    conjunction: finalTerms.join(" "),
    disjunction: extraTerms.length > 0
      ? finalTerms.join(" OR ") + " OR " + extraTerms.join(" OR ")
      : finalTerms.join(" OR "),
  };
}

/**
 * BM25 column weighting for chunks_fts: title(10x), content(1x), section(5x)
 */
export const BM25_WEIGHTS = "bm25(chunks_fts, 10.0, 1.0, 5.0)";

/**
 * BM25 column weighting for libraries_fts: name(10x), slug(5x), category(3x)
 */
export const BM25_WEIGHTS_LIBS = "bm25(libraries_fts, 10.0, 5.0, 3.0)";

/**
 * Execute a tiered FTS5 search: phrase -> conjunction -> disjunction.
 * Returns the results from the first tier that produces matches.
 */
export function tieredFtsSearch<T>(
  rawDb: { prepare(sql: string): { all(...params: unknown[]): T[] } },
  sql: string,
  plan: FtsQueryPlan,
  extraParams: unknown[] = []
): T[] {
  const stmt = rawDb.prepare(sql);

  // Try phrase match first (most specific)
  if (plan.phrase) {
    const results = stmt.all(plan.phrase, ...extraParams);
    if (results.length > 0) return results;
  }

  // Try conjunction (AND — all terms must match)
  if (plan.conjunction) {
    const results = stmt.all(plan.conjunction, ...extraParams);
    if (results.length > 0) return results;
  }

  // Fall back to disjunction (OR — any term matches, with synonyms)
  if (plan.disjunction) {
    return stmt.all(plan.disjunction, ...extraParams);
  }

  return [];
}

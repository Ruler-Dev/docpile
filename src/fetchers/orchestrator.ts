import { scrapeDocSite } from "./scraper.js";
import { logger } from "../utils/logger.js";
import type { FetchedDoc, FetchResult } from "./types.js";

export async function fetchLibraryDocs(
  libraryId: string,
  docUrl?: string
): Promise<FetchResult> {
  if (docUrl) {
    try {
      const docs = await scrapeDocSite(docUrl);
      if (docs.length > 0) {
        logger.info("Scraped docs directly", { docUrl, count: docs.length });
        return { docs, source: "scraped" };
      }
    } catch (err) {
      logger.warn("Scraping failed", { docUrl, error: String(err) });
    }
  }

  throw new Error(`Failed to fetch docs for ${libraryId}: no docUrl provided or scraping failed`);
}

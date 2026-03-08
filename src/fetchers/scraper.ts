import { request } from "undici";
import * as cheerio from "cheerio";
import TurndownService from "turndown";
import { logger } from "../utils/logger.js";
import { withRetry } from "../utils/retry.js";
import { RateLimiter } from "../utils/rate-limiter.js";
import type { FetchedDoc } from "./types.js";

const rateLimiter = new RateLimiter(10); // 10 req/min for scraping

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
});

// Keep code blocks intact
turndown.addRule("pre", {
  filter: ["pre"],
  replacement: (_content, node) => {
    const el = node as unknown as { textContent: string; querySelector: (s: string) => { className?: string } | null };
    const code = el.textContent || "";
    const lang = el.querySelector("code")?.className?.replace(/.*language-(\w+).*/, "$1") || "";
    return `\n\`\`\`${lang}\n${code}\n\`\`\`\n`;
  },
});

export async function scrapeUrl(url: string): Promise<FetchedDoc[]> {
  await rateLimiter.acquire();

  return withRetry(
    async () => {
      logger.info("Scraping URL", { url });

      const { statusCode, body } = await request(url, {
        headers: {
          "User-Agent": "docpile-docs-fetcher/0.1",
          Accept: "text/html",
        },
      });

      if (statusCode !== 200) {
        throw new Error(`Scrape failed: HTTP ${statusCode} for ${url}`);
      }

      const html = await body.text();
      const $ = cheerio.load(html);

      // Remove nav, footer, sidebar, scripts
      $("nav, footer, aside, script, style, .sidebar, .nav, .footer, .header, [role='navigation']").remove();

      // Try to find main content area
      const mainContent =
        $("main").html() ||
        $("article").html() ||
        $("[role='main']").html() ||
        $(".content").html() ||
        $(".docs-content").html() ||
        $("body").html() ||
        "";

      const markdown = turndown.turndown(mainContent);

      if (!markdown.trim()) {
        logger.warn("No content extracted", { url });
        return [];
      }

      const title = $("h1").first().text() || $("title").text() || url;

      return [
        {
          title: title.trim(),
          content: markdown.trim(),
          sourceUrl: url,
        },
      ];
    },
    "scrape",
    { maxRetries: 2 }
  );
}

export async function scrapeDocSite(baseUrl: string, maxPages = 50): Promise<FetchedDoc[]> {
  const visited = new Set<string>();
  const toVisit = [baseUrl];
  const allDocs: FetchedDoc[] = [];

  while (toVisit.length > 0 && visited.size < maxPages) {
    const url = toVisit.pop()!;
    const normalized = url.split("#")[0].split("?")[0];

    if (visited.has(normalized)) continue;
    visited.add(normalized);

    try {
      await rateLimiter.acquire();

      const { statusCode, body } = await request(url, {
        headers: {
          "User-Agent": "docpile-docs-fetcher/0.1",
          Accept: "text/html",
        },
      });

      if (statusCode !== 200) continue;

      const html = await body.text();
      const $ = cheerio.load(html);

      // Extract links from the same doc site
      $("a[href]").each((_, el) => {
        const href = $(el).attr("href");
        if (!href) return;

        try {
          const resolved = new URL(href, url).toString().split("#")[0].split("?")[0];
          if (resolved.startsWith(baseUrl) && !visited.has(resolved)) {
            toVisit.push(resolved);
          }
        } catch {
          // Skip invalid URLs
        }
      });

      // Remove noise
      $("nav, footer, aside, script, style, .sidebar, .nav, .footer, .header").remove();

      const mainContent =
        $("main").html() ||
        $("article").html() ||
        $("[role='main']").html() ||
        $(".content").html() ||
        $("body").html() ||
        "";

      const markdown = turndown.turndown(mainContent);
      if (!markdown.trim()) continue;

      const title = $("h1").first().text() || $("title").text() || url;

      allDocs.push({
        title: title.trim(),
        content: markdown.trim(),
        sourceUrl: normalized,
      });

      logger.info("Scraped page", { url: normalized, pages: allDocs.length });
    } catch (err) {
      logger.warn("Failed to scrape page", { url, error: String(err) });
    }
  }

  return allDocs;
}

#!/usr/bin/env node

/**
 * Example: Scrape documentation from any website into your docpile database.
 *
 * Usage:
 *   npx docpile init          # create the database schema first
 *   node scripts/examples/scrape-web.mjs
 *
 * Customize the LIBRARIES array below with your own sources.
 */

import Database from "better-sqlite3";
import * as cheerio from "cheerio";
import TurndownService from "turndown";
import { request } from "undici";

// ---------- CONFIGURATION ----------

const DB_PATH = "./data/docpile.db";

// Add your libraries here
const LIBRARIES = [
  {
    name: "React",
    slug: "facebook/react",
    docUrl: "https://react.dev/reference",
    type: "library",
  },
  {
    name: "Express",
    slug: "expressjs/express",
    docUrl: "https://expressjs.com/en/guide",
    type: "library",
  },
  // Add more...
];

const MAX_PAGES = 50; // max pages to crawl per library
const DELAY_MS = 2000; // delay between requests (be polite)

// ---------- SCRAPER ----------

const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
});

// Keep code blocks intact
turndown.addRule("pre", {
  filter: ["pre"],
  replacement: (_content, node) => {
    const code = node.textContent || "";
    const langClass = node.querySelector?.("code")?.className || "";
    const lang = langClass.replace(/.*language-(\w+).*/, "$1") || "";
    return `\n\`\`\`${lang}\n${code}\n\`\`\`\n`;
  },
});

async function scrapePage(url) {
  const { statusCode, body } = await request(url, {
    headers: { "User-Agent": "docpile-scraper/0.1", Accept: "text/html" },
  });
  if (statusCode !== 200) throw new Error(`HTTP ${statusCode} for ${url}`);

  const html = await body.text();
  const $ = cheerio.load(html);

  // Remove noise
  $(
    "nav, footer, aside, script, style, .sidebar, .nav, .footer, .header, [role='navigation']"
  ).remove();

  // Find main content
  const mainContent =
    $("main").html() ||
    $("article").html() ||
    $("[role='main']").html() ||
    $(".content").html() ||
    $("body").html() ||
    "";

  const markdown = turndown.turndown(mainContent);
  const title = $("h1").first().text() || $("title").text() || url;

  // Extract same-site links for crawling
  const links = [];
  $("a[href]").each((_, el) => {
    const href = $(el).attr("href");
    if (!href) return;
    try {
      const resolved = new URL(href, url).toString().split("#")[0].split("?")[0];
      links.push(resolved);
    } catch {
      // skip invalid URLs
    }
  });

  return { title: title.trim(), content: markdown.trim(), links };
}

function chunkByHeadings(content) {
  const sections = content.split(/^(?=##\s)/m);
  return sections
    .filter((s) => s.trim())
    .map((section) => {
      const match = section.match(/^##\s+(.+)/);
      return {
        title: match ? match[1] : "Introduction",
        content: section.trim(),
        tokens: Math.ceil(section.length / 4),
      };
    });
}

async function crawlDocSite(baseUrl, maxPages) {
  const visited = new Set();
  const toVisit = [baseUrl];
  const allDocs = [];

  while (toVisit.length > 0 && visited.size < maxPages) {
    const url = toVisit.pop();
    const normalized = url.split("#")[0].split("?")[0];
    if (visited.has(normalized)) continue;
    visited.add(normalized);

    try {
      const { title, content, links } = await scrapePage(url);
      if (content) {
        allDocs.push({ title, content, sourceUrl: normalized });
        console.log(`  [${visited.size}/${maxPages}] ${title}`);
      }

      // Queue same-site links
      for (const link of links) {
        if (link.startsWith(baseUrl) && !visited.has(link)) {
          toVisit.push(link);
        }
      }

      await new Promise((r) => setTimeout(r, DELAY_MS));
    } catch (err) {
      console.error(`  Failed: ${url} - ${err.message}`);
    }
  }

  return allDocs;
}

// ---------- MAIN ----------

const insertLib = db.prepare(
  "INSERT OR IGNORE INTO libraries (name, slug, doc_url, status, type, source) VALUES (?, ?, ?, 'pending', ?, 'scraped')"
);
const insertChunk = db.prepare(
  "INSERT INTO chunks (library_id, title, content, source_url, section, token_count, chunk_index) VALUES (?, ?, ?, ?, ?, ?, ?)"
);
const deleteChunks = db.prepare("DELETE FROM chunks WHERE library_id = ?");
const updateStatus = db.prepare(
  "UPDATE libraries SET status = ?, last_updated = unixepoch() WHERE id = ?"
);

for (const lib of LIBRARIES) {
  console.log(`\nScraping ${lib.name} (${lib.docUrl})...`);

  insertLib.run(lib.name, lib.slug, lib.docUrl, lib.type || "library");
  const row = db.prepare("SELECT id FROM libraries WHERE slug = ?").get(
    lib.slug
  );
  if (!row) continue;

  try {
    const docs = await crawlDocSite(lib.docUrl, MAX_PAGES);

    const allChunks = [];
    for (const doc of docs) {
      const chunks = chunkByHeadings(doc.content);
      for (const chunk of chunks) {
        allChunks.push({ ...chunk, sourceUrl: doc.sourceUrl });
      }
    }

    const tx = db.transaction(() => {
      deleteChunks.run(row.id);
      allChunks.forEach((c, i) =>
        insertChunk.run(
          row.id,
          c.title,
          c.content,
          c.sourceUrl,
          c.title,
          c.tokens,
          i
        )
      );
      updateStatus.run("synced", row.id);
    });
    tx();

    console.log(
      `  -> ${docs.length} pages, ${allChunks.length} chunks indexed`
    );
  } catch (err) {
    console.error(`  -> Failed: ${err.message}`);
    updateStatus.run("error", row.id);
  }
}

db.close();
console.log("\nDone! Database saved to", DB_PATH);

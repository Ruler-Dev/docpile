#!/usr/bin/env python3
"""
Example: Bulk scrape documentation websites into your docpile database.

Uses requests + BeautifulSoup to crawl doc sites and store them as
searchable chunks in SQLite.

Usage:
    pip install requests beautifulsoup4
    npx docpile init                          # create the database schema first
    python scripts/examples/scrape-bulk.py

Customize the LIBRARIES list below with your own sources.
"""

import sqlite3
import requests
from bs4 import BeautifulSoup
import time
import re
from urllib.parse import urljoin, urlparse

# ---------- CONFIGURATION ----------

DB_PATH = "./data/docpile.db"

LIBRARIES = [
    {
        "name": "React",
        "slug": "facebook/react",
        "doc_url": "https://react.dev/reference",
        "type": "library",
    },
    {
        "name": "Django",
        "slug": "django/django",
        "doc_url": "https://docs.djangoproject.com/en/5.0/",
        "type": "library",
    },
    {
        "name": "Design Patterns",
        "slug": "_arch/design-patterns",
        "doc_url": "https://refactoring.guru/design-patterns",
        "type": "architecture",
    },
    # Add more...
]

MAX_PAGES = 50  # max pages per library
DELAY = 2  # seconds between requests
USER_AGENT = "docpile-scraper/0.1 (documentation indexer)"

# ---------- SCRAPER ----------


def scrape_page(url):
    """Scrape a single page and return title + text content."""
    resp = requests.get(
        url, headers={"User-Agent": USER_AGENT}, timeout=30, allow_redirects=True
    )
    resp.raise_for_status()

    soup = BeautifulSoup(resp.text, "html.parser")

    # Remove noise elements
    for tag in soup.find_all(
        ["nav", "footer", "aside", "script", "style", "header"]
    ):
        tag.decompose()

    # Find main content area
    main = (
        soup.find("main")
        or soup.find("article")
        or soup.find(attrs={"role": "main"})
        or soup.find(class_="content")
        or soup.find("body")
    )
    if not main:
        return None, None, []

    title_tag = soup.find("h1")
    title = title_tag.get_text(strip=True) if title_tag else url
    text = main.get_text(separator="\n", strip=True)

    # Extract same-site links
    links = []
    for a in soup.find_all("a", href=True):
        href = a["href"]
        try:
            resolved = urljoin(url, href).split("#")[0].split("?")[0]
            links.append(resolved)
        except Exception:
            pass

    return title, text, links


def crawl_site(base_url, max_pages):
    """Crawl a documentation site, returning all pages."""
    visited = set()
    to_visit = [base_url]
    pages = []
    base_domain = urlparse(base_url).netloc

    while to_visit and len(visited) < max_pages:
        url = to_visit.pop(0)
        normalized = url.rstrip("/")
        if normalized in visited:
            continue
        visited.add(normalized)

        try:
            title, text, links = scrape_page(url)
            if not text or len(text) < 100:
                continue

            pages.append({"title": title, "content": text, "url": url})
            print(f"    [{len(pages)}/{max_pages}] {title[:60]}")

            # Queue same-site links
            for link in links:
                link_norm = link.rstrip("/")
                if (
                    urlparse(link).netloc == base_domain
                    and link.startswith(base_url)
                    and link_norm not in visited
                ):
                    to_visit.append(link)

            time.sleep(DELAY)

        except Exception as e:
            print(f"    Failed: {url} ({e})")

    return pages


def chunk_text(text, max_tokens=1500):
    """Split text into chunks at heading boundaries."""
    sections = re.split(r"\n(?=#+\s)", text)
    chunks = []

    for section in sections:
        section = section.strip()
        if not section:
            continue

        match = re.match(r"(#+)\s+(.+)", section)
        title = match.group(2) if match else "Content"
        token_count = len(section) // 4

        # Split oversized chunks at paragraph boundaries
        if token_count > max_tokens:
            paragraphs = section.split("\n\n")
            current = ""
            for para in paragraphs:
                if len(current + para) // 4 > max_tokens and current:
                    chunks.append(
                        {
                            "title": title,
                            "content": current.strip(),
                            "tokens": len(current) // 4,
                        }
                    )
                    current = para
                else:
                    current += "\n\n" + para if current else para
            if current.strip():
                chunks.append(
                    {
                        "title": title,
                        "content": current.strip(),
                        "tokens": len(current) // 4,
                    }
                )
        else:
            chunks.append({"title": title, "content": section, "tokens": token_count})

    return chunks


# ---------- MAIN ----------


def main():
    conn = sqlite3.connect(DB_PATH)
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    cur = conn.cursor()

    for lib in LIBRARIES:
        print(f"\n{'='*60}")
        print(f"Scraping {lib['name']} ({lib['doc_url']})")
        print(f"{'='*60}")

        # Insert library
        cur.execute(
            "INSERT OR IGNORE INTO libraries (name, slug, doc_url, status, type, source) "
            "VALUES (?, ?, ?, 'pending', ?, 'scraped')",
            (lib["name"], lib["slug"], lib["doc_url"], lib.get("type", "library")),
        )
        conn.commit()

        cur.execute("SELECT id FROM libraries WHERE slug = ?", (lib["slug"],))
        row = cur.fetchone()
        if not row:
            continue
        lib_id = row[0]

        try:
            pages = crawl_site(lib["doc_url"], MAX_PAGES)

            if not pages:
                print(f"  -> No content found")
                cur.execute(
                    "UPDATE libraries SET status = 'error' WHERE id = ?", (lib_id,)
                )
                conn.commit()
                continue

            # Chunk all pages
            all_chunks = []
            for page in pages:
                chunks = chunk_text(page["content"])
                all_chunks.extend(chunks)

            # Insert into database
            cur.execute("DELETE FROM chunks WHERE library_id = ?", (lib_id,))
            for i, chunk in enumerate(all_chunks):
                cur.execute(
                    "INSERT INTO chunks (library_id, title, content, section, token_count, chunk_index) "
                    "VALUES (?, ?, ?, ?, ?, ?)",
                    (
                        lib_id,
                        chunk["title"],
                        chunk["content"],
                        chunk["title"],
                        chunk["tokens"],
                        i,
                    ),
                )

            cur.execute(
                "UPDATE libraries SET status = 'synced', "
                "last_updated = strftime('%%s','now') WHERE id = ?",
                (lib_id,),
            )
            conn.commit()

            print(f"  -> {len(pages)} pages, {len(all_chunks)} chunks indexed")

        except Exception as e:
            print(f"  -> Failed: {e}")
            cur.execute(
                "UPDATE libraries SET status = 'error' WHERE id = ?", (lib_id,)
            )
            conn.commit()

    conn.close()
    print(f"\nDone! Database saved to {DB_PATH}")


if __name__ == "__main__":
    main()

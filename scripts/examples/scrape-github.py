#!/usr/bin/env python3
"""
Example: Fetch documentation from GitHub repositories into your docpile database.

Fetches README + docs/ folder content via the GitHub API.

Usage:
    npx docpile init                          # create the database schema first
    export GITHUB_TOKEN=ghp_your_token_here   # recommended: 5000 req/hr vs 60/hr
    python scripts/examples/scrape-github.py

Customize the REPOS list below with your own repositories.
"""

import sqlite3
import requests
import base64
import os
import time

# ---------- CONFIGURATION ----------

DB_PATH = "./data/docpile.db"

# Your GitHub personal access token (fine-grained, public repos read-only)
# Without a token: 60 requests/hour. With a token: 5,000 requests/hour.
GITHUB_TOKEN = os.environ.get("GITHUB_TOKEN")

# Add your repos here
REPOS = [
    {"name": "Zustand", "slug": "pmndrs/zustand", "type": "library"},
    {"name": "Jotai", "slug": "pmndrs/jotai", "type": "library"},
    {"name": "PayloadsAllTheThings", "slug": "swisskyrepo/PayloadsAllTheThings", "type": "security"},
    # Add more...
]

DOCS_FOLDERS = ["docs", "doc", "documentation", "guide"]  # folders to look for
DELAY = 0.5  # seconds between API requests

# ---------- SCRAPER ----------

headers = {"Accept": "application/vnd.github.v3+json"}
if GITHUB_TOKEN:
    headers["Authorization"] = f"Bearer {GITHUB_TOKEN}"
    print(f"Using GitHub token (5,000 req/hr)")
else:
    print("WARNING: No GITHUB_TOKEN set. Rate limited to 60 req/hr.")
    print("Set it with: export GITHUB_TOKEN=ghp_your_token_here\n")


def fetch_readme(slug):
    """Fetch the README from a repo."""
    resp = requests.get(
        f"https://api.github.com/repos/{slug}/readme",
        headers=headers,
        timeout=30,
    )
    if resp.status_code != 200:
        return None

    data = resp.json()
    content = base64.b64decode(data["content"]).decode("utf-8", errors="replace")
    return {"title": "README", "content": content}


def fetch_docs_folder(slug):
    """Fetch all markdown files from docs/ folder."""
    docs = []

    for folder in DOCS_FOLDERS:
        resp = requests.get(
            f"https://api.github.com/repos/{slug}/contents/{folder}",
            headers=headers,
            timeout=30,
        )
        if resp.status_code != 200:
            continue

        for item in resp.json():
            if not isinstance(item, dict):
                continue
            name = item.get("name", "")
            if not name.endswith((".md", ".mdx", ".rst", ".txt")):
                continue

            download_url = item.get("download_url")
            if not download_url:
                continue

            file_resp = requests.get(download_url, headers=headers, timeout=30)
            if file_resp.status_code == 200:
                title = name.rsplit(".", 1)[0].replace("-", " ").replace("_", " ").title()
                docs.append({"title": title, "content": file_resp.text})

            time.sleep(DELAY)

        if docs:
            break  # found docs in this folder, stop looking

    return docs


def chunk_text(text, max_chars=6000):
    """Split text into chunks at heading boundaries."""
    import re

    sections = re.split(r"\n(?=#+\s)", text)
    chunks = []

    for section in sections:
        if not section.strip():
            continue
        match = re.match(r"(#+)\s+(.+)", section)
        title = match.group(2) if match else "Content"
        token_count = len(section) // 4
        chunks.append(
            {"title": title, "content": section.strip(), "tokens": token_count}
        )

    return chunks


# ---------- MAIN ----------

def main():
    conn = sqlite3.connect(DB_PATH)
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    cur = conn.cursor()

    for repo in REPOS:
        print(f"Fetching {repo['name']} ({repo['slug']})...")

        cur.execute(
            "INSERT OR IGNORE INTO libraries (name, slug, status, type, source) "
            "VALUES (?, ?, 'pending', ?, 'github')",
            (repo["name"], repo["slug"], repo.get("type", "library")),
        )
        conn.commit()

        cur.execute("SELECT id FROM libraries WHERE slug = ?", (repo["slug"],))
        row = cur.fetchone()
        if not row:
            continue
        lib_id = row[0]

        try:
            all_docs = []

            # Fetch README
            readme = fetch_readme(repo["slug"])
            if readme:
                all_docs.append(readme)
            time.sleep(DELAY)

            # Fetch docs folder
            folder_docs = fetch_docs_folder(repo["slug"])
            all_docs.extend(folder_docs)

            if not all_docs:
                print(f"  -> No docs found")
                cur.execute(
                    "UPDATE libraries SET status = 'error' WHERE id = ?", (lib_id,)
                )
                conn.commit()
                continue

            # Chunk and insert
            cur.execute("DELETE FROM chunks WHERE library_id = ?", (lib_id,))

            chunk_idx = 0
            for doc in all_docs:
                chunks = chunk_text(doc["content"])
                for chunk in chunks:
                    cur.execute(
                        "INSERT INTO chunks (library_id, title, content, section, token_count, chunk_index) "
                        "VALUES (?, ?, ?, ?, ?, ?)",
                        (
                            lib_id,
                            chunk["title"],
                            chunk["content"],
                            chunk["title"],
                            chunk["tokens"],
                            chunk_idx,
                        ),
                    )
                    chunk_idx += 1

            cur.execute(
                "UPDATE libraries SET status = 'synced', source = 'github', "
                "last_updated = strftime('%%s','now') WHERE id = ?",
                (lib_id,),
            )
            conn.commit()
            print(f"  -> {len(all_docs)} docs, {chunk_idx} chunks indexed")

        except Exception as e:
            print(f"  -> Failed: {e}")
            cur.execute(
                "UPDATE libraries SET status = 'error' WHERE id = ?", (lib_id,)
            )
            conn.commit()

        time.sleep(DELAY)

    conn.close()
    print(f"\nDone! Database saved to {DB_PATH}")


if __name__ == "__main__":
    main()

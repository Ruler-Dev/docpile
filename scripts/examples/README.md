# Example Scrapers

These are example scripts for building your own docpile database. Fork and customize them for your needs.

## Available Examples

| Script | Language | What it does |
|--------|----------|-------------|
| `scrape-web.mjs` | Node.js | Crawl documentation websites (multi-page) |
| `scrape-bulk.py` | Python | Bulk scrape doc sites with BeautifulSoup |
| `scrape-github.py` | Python | Fetch docs from GitHub repos via API |

## Prerequisites

```bash
# Make sure the database schema exists
npx docpile init
```

### For Node.js scripts
No extra dependencies -- uses the same packages as docpile.

### For Python scripts
```bash
pip install requests beautifulsoup4
```

### GitHub API token (for scrape-github.py)
```bash
# Optional but recommended (60 req/hr without, 5000 req/hr with)
export GITHUB_TOKEN=ghp_your_token_here
```

Create a fine-grained token at https://github.com/settings/tokens with "Public Repositories (read-only)" access.

## Usage

1. Edit the script's `LIBRARIES` / `REPOS` list with your sources
2. Run the script
3. Start docpile: `npx docpile start`

## Tips

- **Be polite**: All examples include delays between requests. Don't remove them.
- **Start small**: Test with 1-2 libraries before scraping hundreds.
- **Check results**: `sqlite3 data/docpile.db "SELECT name, status FROM libraries;"`
- **Backup**: `cp data/docpile.db data/backup.db` before large scraping runs.

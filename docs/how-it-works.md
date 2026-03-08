# How docpile Works

## Architecture Overview

```
+------------------------------------------------------------+
|                    Your LLM Client                          |
|         (Claude Code, Cursor, VS Code, etc.)               |
+----------------------------+-------------------------------+
                             | MCP Protocol (stdio or HTTP)
                             v
+------------------------------------------------------------+
|                    docpile MCP Server                        |
|                                                             |
|  +---------------+  +---------------+  +---------------+   |
|  |  get_docs     |  |   search      |  |  get_guide    |   |
|  |  (main tool)  |  |               |  |               |   |
|  +-------+-------+  +---------------+  +---------------+   |
|          |                                                  |
|  +-------v---------------------------------------------+   |
|  |              AI Re-Ranker                            |   |
|  |  BM25 + title match + code density + diversity      |   |
|  +-------+---------------------------------------------+   |
|          |                                                  |
|  +-------v---------------------------------------------+   |
|  |           SQLite + FTS5 Full-Text Search             |   |
|  |     SQLite + FTS5 - porter stemming - BM25       |   |
|  +------------------------------------------------------+  |
+------------------------------------------------------------+
```

## What Happens When You Ask for Docs

When you (or your LLM) call `get_docs` with a library and topic:

### 1. Library Resolution
The server matches your query to a library in the database. It tries:
- Exact slug match (`facebook/react`)
- Exact name match (`react`)
- Fuzzy LIKE match (`%react%`)

### 2. Full-Text Search (FTS5)
Your topic query hits the FTS5 index using BM25 ranking with porter stemming. For example, "hooks useEffect" matches documents containing "hook", "hooks", "useEffect", etc.

### 3. AI Re-Ranking
Raw FTS5 results are re-scored using multiple signals:

| Signal | Weight | What it measures |
|--------|--------|-----------------|
| BM25 score | 30% | Text relevance (term frequency, document frequency) |
| Title match | 25% | Does the chunk title match the query? |
| Code block density | 20% | Chunks with code examples score higher |
| Section diversity | 15% | Prefer chunks from different sections |
| Query term density | 10% | How many query terms appear in the chunk |

### 4. Diverse Selection
The top-ranked chunks are selected with **section diversity** -- the system avoids returning 5 chunks from the same section. Instead, it picks the best chunk from each section up to the token budget.

### 5. Token Budget
Results are accumulated until the token budget is reached (default: 5000 tokens). This ensures the response fits within the LLM's context window without waste.

## Data Pipeline

### How documentation is indexed

```
Documentation URL
        |
        v
   Web Scraper (cheerio + turndown)
        |
        v
   Raw Markdown
        |
        v
   Chunker (split by ## headings)
        |
        v
   Processor (extract code blocks, count tokens)
        |
        v
   SQLite INSERT + FTS5 index
```

### Chunking Strategy

Documents are split intelligently:
- Split at `##` and `###` headings (each heading starts a new chunk)
- If a chunk exceeds 1,500 tokens, split further at paragraph boundaries
- Code blocks are **never** split mid-block
- Each chunk retains its heading context for better search relevance

## Database Schema

```sql
-- Libraries table
libraries (id, name, slug, version, source, type, status, last_updated)
  -- type: library, architecture, security, devops, etc.
  -- source: 'scraped' or 'github'
  -- status: 'pending', 'synced', or 'error'

-- Documentation chunks
chunks (id, library_id, title, content, code_blocks, section, token_count)
  -- Cascading delete: removing a library deletes all its chunks

-- Full-text search (FTS5 virtual tables)
chunks_fts (title, content, section)
  -- Porter stemming + unicode support
  -- Auto-synced via triggers on INSERT/UPDATE/DELETE

libraries_fts (name, slug, category)
  -- For fast library name search
```

## Automatic Updates

docpile includes a built-in cron scheduler that runs every N hours (default: 24). It re-fetches documentation for all tracked libraries, so your local cache stays fresh without manual intervention.

## Security & Privacy

- **All data is local** -- docs are stored in a SQLite file on your machine
- **No telemetry** -- docpile never phones home
- **No API keys required** -- everything works without authentication
- **Rate-limited** -- the scraper uses respectful delays to avoid overloading sources

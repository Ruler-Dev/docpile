# Deploy docpile with Any MCP-Compatible Client

docpile works with any client that implements the [Model Context Protocol](https://modelcontextprotocol.io/). This guide covers the general setup.

## Prerequisites

```bash
git clone https://github.com/Ruler-Dev/docpile.git
cd docpile
npm install
npm run build
```

Then initialize your database: `npx docpile init` and add libraries (see main README).

## Transport Options

docpile supports two MCP transports:

### Stdio Transport

The server communicates over stdin/stdout. This is the standard for most MCP clients.

```bash
node /path/to/docpile/dist/index.js start
```

The server reads JSON-RPC from stdin and writes responses to stdout. Logs go to stderr.

### HTTP Transport

The server exposes HTTP endpoints with both modern and legacy protocols.

```bash
node /path/to/docpile/dist/index.js serve
# Listening on http://localhost:3777
```

Endpoints:
- `POST /mcp` -- Streamable HTTP transport (MCP 2025-11-25)
- `GET /sse` + `POST /messages` -- Legacy SSE transport (MCP 2024-11-05)
- `GET /health` -- Health check (`{"status":"ok","version":"0.1.0"}`)

## Generic MCP Configuration

Most MCP clients accept a JSON config. The standard format:

### Stdio

```json
{
  "mcpServers": {
    "docpile": {
      "command": "node",
      "args": ["/absolute/path/to/docpile/dist/index.js", "start"]
    }
  }
}
```

### HTTP

```json
{
  "mcpServers": {
    "docpile": {
      "type": "http",
      "url": "http://localhost:3777/mcp"
    }
  }
}
```

## Available Tools

Once connected, the client sees 6 tools:

### `search`
Find libraries in the database by name or keyword. Returns slugs for use with `get_docs`.

```json
{
  "name": "search",
  "arguments": {
    "query": "state management",
    "domain": "library"
  }
}
```

Parameters:
- `query` (required) -- search term
- `domain` (optional) -- filter by domain: `library`, `security`, `devops`, `architecture`, `algorithms`, `datascience`, `gamedev`, `embedded`, `reference`, `standards`

### `get_docs`
Get documentation for a specific library, tool, or knowledge source. Works for all types.

```json
{
  "name": "get_docs",
  "arguments": {
    "library": "react",
    "topic": "hooks useEffect",
    "tokens": 5000
  }
}
```

Parameters:
- `library` (required) -- library name or slug (e.g., "react", "facebook/react")
- `topic` (optional) -- search query to filter docs
- `tokens` (optional, default 5000) -- max token budget for response

### `get_guide`
Cross-source knowledge synthesis. Searches all sources in a domain for a topic.

```json
{
  "name": "get_guide",
  "arguments": {
    "topic": "microservices event-driven",
    "domain": "architecture",
    "tokens": 5000
  }
}
```

Parameters:
- `topic` (required) -- the concept or scenario
- `domain` (required) -- one of: `architecture`, `security`, `devops`, `sysdesign`, `datascience`, `algorithms`, `gamedev`, `embedded`, `reference`, `standards`
- `tokens` (optional, default 5000) -- max token budget

### `add_library`
Add a new library and trigger background sync.

```json
{
  "name": "add_library",
  "arguments": {
    "name": "axios",
    "slug": "axios/axios",
    "docUrl": "https://axios-http.com/docs/intro"
  }
}
```

### `list_libraries`
List all tracked libraries with their sync status.

```json
{
  "name": "list_libraries",
  "arguments": {}
}
```

### `update_library`
Re-fetch and re-index a library's documentation.

```json
{
  "name": "update_library",
  "arguments": {
    "library": "react"
  }
}
```

## Compatible Clients

docpile works with any MCP client, including:

| Client | Transport | Config Location |
|--------|-----------|----------------|
| Claude Code | stdio/http | `.mcp.json` or `claude mcp add` |
| Claude Desktop | stdio | `claude_desktop_config.json` |
| VS Code + Copilot | stdio/http | `.vscode/mcp.json` |
| Cursor | stdio/http | `.cursor/mcp.json` |
| Windsurf | stdio/http | MCP settings panel |
| OpenCode | stdio/http | `opencode.json` |
| LM Studio | stdio/http | `~/.lmstudio/mcp.json` |
| Zed | stdio | `settings.json` |
| Continue.dev | stdio/http | `.continue/config.json` |
| Cline | stdio | VS Code settings |
| Aider | stdio | `--mcp` flag |
| Roo Code | stdio/http | MCP settings |

## Running as a Service

For HTTP transport, you may want docpile running permanently:

### Docker (recommended)

```bash
docker compose up -d
# Health check: curl http://localhost:3777/health
```

### PM2 (cross-platform)

```bash
npm install -g pm2
pm2 start dist/index.js --name docpile -- serve
pm2 save
pm2 startup
```

### systemd (Linux)

```ini
[Unit]
Description=docpile MCP Documentation Server
After=network.target

[Service]
Type=simple
User=youruser
WorkingDirectory=/path/to/docpile
ExecStart=/usr/bin/node dist/index.js serve
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target
```

## Automatic Updates

docpile includes a built-in scheduler that checks for documentation updates every 24 hours (configurable via `updateIntervalHours` in `docpile.config.json`). This runs automatically when the server is active.

To manually trigger an update:

```bash
npx docpile update           # Update all libraries
npx docpile update react     # Update specific library
```

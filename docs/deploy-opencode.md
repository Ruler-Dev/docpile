# Deploy docpile with OpenCode

[OpenCode](https://github.com/opencode-ai/opencode) is an open-source terminal-based coding assistant that supports MCP servers.

## Prerequisites

```bash
git clone https://github.com/Ruler-Dev/docpile.git
cd docpile
npm install
npm run build
```

Then initialize your database: `npx docpile init` and add libraries (see main README).

## Setup

### Option 1: Project-level config

Create `opencode.json` in your project root:

```json
{
  "mcp": {
    "docpile": {
      "type": "stdio",
      "command": "node",
      "args": ["/absolute/path/to/docpile/dist/index.js", "start"]
    }
  }
}
```

### Option 2: Global config

Edit `~/.config/opencode/config.json` (Linux/macOS) or `%APPDATA%\opencode\config.json` (Windows):

```json
{
  "mcp": {
    "docpile": {
      "type": "stdio",
      "command": "node",
      "args": ["/absolute/path/to/docpile/dist/index.js", "start"]
    }
  }
}
```

On Windows:

```json
{
  "mcp": {
    "docpile": {
      "type": "stdio",
      "command": "node",
      "args": ["C:\\Users\\yourname\\docpile\\dist\\index.js", "start"]
    }
  }
}
```

### Option 3: HTTP transport

Start the docpile HTTP server in a separate terminal:

```bash
npx docpile serve
```

Then configure OpenCode:

```json
{
  "mcp": {
    "docpile": {
      "type": "http",
      "url": "http://localhost:3777/mcp"
    }
  }
}
```

## Verify

1. Start OpenCode: `opencode`
2. The docpile tools should appear in the available tools list
3. Ask: *"Use get_docs to get documentation for fastapi"*

## Available Tools

| Tool | What it does |
|------|-------------|
| `search` | Find libraries by name or keyword |
| `get_docs` | Get documentation for a specific library + topic |
| `get_guide` | Cross-source knowledge synthesis for a domain |
| `add_library` | Add and index a new library |
| `list_libraries` | List tracked libraries and sync status |
| `update_library` | Re-fetch and re-index a library |

## Usage Tips

- OpenCode will auto-detect when to use docpile tools based on your queries
- You can explicitly ask for docs: *"Look up the Express.js middleware documentation using docpile"*
- `get_guide` is great for broad concepts: *"Get a guide about design patterns for this codebase"*
- Use `search` first if you're not sure what's in the database

## Troubleshooting

**Tools not appearing:**
- Verify the path is absolute
- Test `node /path/to/docpile/dist/index.js start` works manually
- Check OpenCode logs for MCP connection errors

**Connection drops:**
- If using HTTP transport, ensure `npx docpile serve` stays running
- For long sessions, stdio transport is more reliable

# Deploy docpile with Cursor

Cursor supports MCP servers natively. docpile integrates seamlessly to provide documentation context in Composer and Chat.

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

Create `.cursor/mcp.json` in your project root:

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

On Windows:

```json
{
  "mcpServers": {
    "docpile": {
      "command": "node",
      "args": ["C:\\Users\\yourname\\docpile\\dist\\index.js", "start"]
    }
  }
}
```

### Option 2: Global config

Go to **Cursor Settings** -> **MCP** -> **Add new MCP server**:

- **Name**: `docpile`
- **Type**: `command`
- **Command**: `node /absolute/path/to/docpile/dist/index.js start`

Or edit `~/.cursor/mcp.json` directly:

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

### Option 3: HTTP transport

Start docpile as an HTTP server in a separate terminal:

```bash
npx docpile serve
```

In Cursor MCP settings:

```json
{
  "mcpServers": {
    "docpile": {
      "url": "http://localhost:3777/mcp"
    }
  }
}
```

## Verify

1. Open Cursor Settings -> MCP -- docpile should show a green dot
2. Open Composer (`Ctrl+I`) or Chat (`Ctrl+L`)
3. Ask: *"Use docpile get_docs to show me Prisma documentation"*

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

- Cursor's Composer mode automatically uses MCP tools when relevant
- In Chat, you can explicitly reference docpile: *"@docpile get docs for tailwindcss"*
- Works great with Cursor's agent mode for multi-step coding tasks
- Use `get_guide` for broad concepts: *"Get a guide about event-driven architecture"*

## Troubleshooting

**Red dot in MCP settings:**
- Check the path is correct and absolute
- Run `npx docpile start` manually to test it works
- Look at Cursor's developer console for error messages

**Server crashes:**
- Ensure `npm run build` succeeded
- Check `npx docpile list` works from the terminal
- Verify Node.js 18+ is installed

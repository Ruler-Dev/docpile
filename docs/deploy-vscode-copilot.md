# Deploy docpile with VS Code + GitHub Copilot

VS Code supports MCP servers through GitHub Copilot Chat (agent mode). This lets Copilot access docpile documentation directly in your editor.

## Prerequisites

```bash
git clone https://github.com/Ruler-Dev/docpile.git
cd docpile
npm install
npm run build
```

Then initialize your database: `npx docpile init` and add libraries (see main README).

## Setup

### Option 1: Stdio transport (recommended)

Create or edit `.vscode/mcp.json` in your workspace root:

```json
{
  "servers": {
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
  "servers": {
    "docpile": {
      "command": "node",
      "args": ["C:\\Users\\yourname\\docpile\\dist\\index.js", "start"]
    }
  }
}
```

### Option 2: HTTP transport

Start the docpile HTTP server in a separate terminal:

```bash
cd /path/to/docpile
npx docpile serve
# Server listening on http://localhost:3777
```

Then in `.vscode/mcp.json`:

```json
{
  "servers": {
    "docpile": {
      "type": "http",
      "url": "http://localhost:3777/mcp"
    }
  }
}
```

### Option 3: User-level config (all workspaces)

Open VS Code settings (`Ctrl+,`) and search for `mcp`. Add to your `settings.json`:

```json
{
  "github.copilot.chat.mcp.servers": {
    "docpile": {
      "command": "node",
      "args": ["/absolute/path/to/docpile/dist/index.js", "start"]
    }
  }
}
```

## Verify

1. Open Copilot Chat (`Ctrl+Shift+I`)
2. Switch to **Agent mode** (click the mode selector at the top)
3. You should see docpile tools listed when you click the tools icon
4. Ask: *"Use get_docs to show me Next.js routing documentation"*

## Requirements

- VS Code 1.99+ (MCP support)
- GitHub Copilot extension with Copilot Chat
- Agent mode enabled (default in recent versions)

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

- In agent mode, Copilot automatically discovers when to use docpile tools
- You can explicitly ask: *"Search docpile for libraries about state management"*
- Works alongside other MCP servers -- docpile handles documentation, others handle different tasks
- Use *"Get a guide about SOLID principles"* for cross-source architecture knowledge

## Troubleshooting

**MCP server not detected:**
- Ensure you're in Agent mode, not Ask or Edit mode
- Restart VS Code after adding the config
- Check the Output panel -> "GitHub Copilot Chat" for errors

**HTTP transport not connecting:**
- Verify `npx docpile serve` is running
- Check `http://localhost:3777/health` returns `{"status":"ok"}`
- Ensure no firewall blocking port 3777

# Deploy docpile with LM Studio

[LM Studio](https://lmstudio.ai/) runs local LLMs and supports MCP servers for tool use. docpile provides documentation context to any local model.

## Prerequisites

```bash
git clone https://github.com/Ruler-Dev/docpile.git
cd docpile
npm install
npm run build
```

Then initialize your database: `npx docpile init` and add libraries (see main README).

## Setup

### Option 1: LM Studio UI (v0.3+)

1. Open LM Studio
2. Go to **Settings** (gear icon) -> **MCP Servers**
3. Click **Add Server**
4. Configure:
   - **Name**: `docpile`
   - **Transport**: `stdio`
   - **Command**: `node`
   - **Arguments**: `/absolute/path/to/docpile/dist/index.js start`
5. Click **Save** and toggle the server **On**

### Option 2: Config file

Edit LM Studio's MCP config file:

- **macOS**: `~/.lmstudio/mcp.json`
- **Windows**: `%USERPROFILE%\.lmstudio\mcp.json`
- **Linux**: `~/.lmstudio/mcp.json`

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

### Option 3: HTTP transport via SSE (recommended for LM Studio)

HTTP transport works well with LM Studio since the server runs independently:

1. Start docpile HTTP server in a separate terminal:

```bash
npx docpile serve
# Server listening on http://localhost:3777
```

2. In LM Studio MCP config (`~/.lmstudio/mcp.json`), add:

```json
{
  "mcpServers": {
    "docpile": {
      "url": "http://localhost:3777/sse"
    }
  }
}
```

Or if running via Docker on a different port:

```json
{
  "mcpServers": {
    "docpile": {
      "url": "http://localhost:3778/sse"
    }
  }
}
```

## Verify

1. Load a model that supports tool use (e.g., Llama 3.1, Qwen 2.5, Mistral)
2. In the chat, you should see docpile tools available
3. Ask: *"Use the get_docs tool to find React documentation about hooks"*

## Available Tools

| Tool | What it does |
|------|-------------|
| `search` | Find libraries by name or keyword |
| `get_docs` | Get documentation for a specific library + topic |
| `get_guide` | Cross-source knowledge synthesis for a domain |
| `add_library` | Add and index a new library |
| `list_libraries` | List tracked libraries and sync status |
| `update_library` | Re-fetch and re-index a library |

## Important Notes

- **Model compatibility**: Not all local models support tool calling well. Models with strong tool-use support: Llama 3.1 8B+, Qwen 2.5 7B+, Mistral 7B+
- **Token budget**: Local models have smaller context windows. Use the `tokens` parameter in `get_docs` to limit output (e.g., `tokens: 3000`)
- **HTTP transport is preferred** for LM Studio since it decouples the doc server from the model runtime

## Usage Tips

- Start with smaller token budgets (`tokens: 2000-3000`) for 8B models
- Use `search` first to find the exact library name before calling `get_docs`
- `get_guide` works great even with smaller models for broad topics

## Troubleshooting

**Model doesn't use tools:**
- Ensure you're using a model with tool-calling support
- Try explicitly asking: *"Call the get_docs tool with library='react' and topic='hooks'"*
- Some models need the system prompt to mention tool availability

**HTTP server not reachable:**
- Check `http://localhost:3777/health` in a browser
- Ensure no firewall is blocking port 3777
- Try a different port: edit `httpPort` in `docpile.config.json`

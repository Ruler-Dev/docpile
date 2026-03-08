# Deploy docpile with Claude Code

Claude Code (Anthropic's CLI) supports MCP servers natively via stdio transport.

## Prerequisites

```bash
git clone https://github.com/Ruler-Dev/docpile.git
cd docpile
npm install
npm run build
```

Then initialize and populate your database:

```bash
npx docpile init
npx docpile add facebook/react -n "React" -u "https://react.dev/reference"
npx docpile update
```

See the main README for more scraping options.

## Setup

### Option 1: Project-level config (recommended)

Add to your project's `.mcp.json` in the project root:

```json
{
  "mcpServers": {
    "docpile": {
      "command": "node",
      "args": ["/absolute/path/to/docpile/dist/index.js", "start"],
      "env": {}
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
      "args": ["C:\\Users\\yourname\\docpile\\dist\\index.js", "start"],
      "env": {}
    }
  }
}
```

### Option 2: Global config via CLI

```bash
claude mcp add docpile -- node /absolute/path/to/docpile/dist/index.js start
```

### Option 3: HTTP transport (Docker or remote)

If you're running docpile as an HTTP server (e.g. via Docker):

```bash
npx docpile serve
# or: docker compose up -d
```

Then in `.mcp.json`:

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

Start Claude Code and check that docpile tools are available:

```
claude
> /mcp
```

You should see `docpile` listed with 6 tools. Test it:

```
> Use get_docs to get React hooks documentation
```

## Available Tools

| Tool | What it does | Example prompt |
|------|-------------|----------------|
| `search` | Find libraries by name | *"Search for state management libraries"* |
| `get_docs` | Get documentation for a library | *"Get React hooks documentation"* |
| `get_guide` | Cross-source knowledge guide | *"Get a guide about microservices patterns"* |
| `add_library` | Add a new library | *"Add axios to docpile"* |
| `list_libraries` | List all tracked libraries | *"What libraries are available?"* |
| `update_library` | Re-fetch a library's docs | *"Update the React docs"* |

## Usage Tips

- **Just ask naturally** -- Claude will automatically call docpile tools when you ask about documentation. No need to mention tool names.
- Say *"Show me the Express middleware docs"* and Claude will call `get_docs` for you.
- Say *"What design patterns should I use?"* and Claude will call `get_guide` with domain `architecture`.
- For security tools: *"Get nmap port scanning documentation"* works via `get_docs`.
- For broad concepts: *"Get a guide about SQL injection across all security sources"* uses `get_guide`.

## Troubleshooting

**Tools not showing up:**
- Make sure `npm run build` completed without errors
- Verify the path in config is absolute and correct
- Run `/mcp` in Claude Code to check status

**Empty results:**
- Make sure `data/docpile.db` exists in the docpile directory
- Check `npx docpile list` -- libraries should show status "synced"

**Permission errors on Windows:**
- Use forward slashes or escaped backslashes in the path
- Run Claude Code from a terminal with access to Node.js

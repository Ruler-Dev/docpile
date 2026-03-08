import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { randomUUID } from "node:crypto";
import { URL } from "node:url";
import { z } from "zod";

import { search, searchSchema } from "./tools/search.js";
import { getDocs, getDocsSchema } from "./tools/get-docs.js";
import { getGuide, getGuideSchema } from "./tools/get-guide.js";
import { addLibrary, addLibrarySchema } from "./tools/add-library.js";

import { listLibraries } from "./tools/list-libraries.js";
import { updateLibrary, updateLibrarySchema } from "./tools/update-library.js";

function createMcpServer(): McpServer {
  const server = new McpServer({
    name: "docpile",
    version: "0.1.0",
  });

  server.tool(
    "search",
    "FIRST tool to use. Search for any library, framework, security tool, or knowledge source by name. Returns slugs for use with get_docs. Optionally filter by domain: 'security' for pentesting tools, 'devops' for CI/CD/infra, 'algorithms' for CS fundamentals, 'reference' for cheatsheets, 'standards' for web specs (MDN), etc. Returns top 10 results ranked by relevance with chunk counts.",
    searchSchema.shape,
    async (input) => search(searchSchema.parse(input))
  );

  server.tool(
    "get_docs",
    "Get documentation for a specific library, tool, or knowledge source. Works for ALL types — programming libraries (React, Django), security tools (nmap, burpsuite), knowledge sources (kubernetes, scikit-learn). Auto-detects the domain from the library type. REQUIRES a slug from search. Optionally filter by topic (e.g. 'hooks', 'port scanning', 'middleware'). Uses FTS5 full-text search with BM25 column weighting + AI re-ranking for precise results.",
    getDocsSchema.shape,
    async (input) => getDocs(getDocsSchema.parse(input))
  );

  server.tool(
    "get_guide",
    "Cross-source knowledge synthesis. Searches ALL sources in a domain for a scenario/concept. Use for broad questions spanning multiple sources: 'SQL injection' across security tools, 'SOLID principles' in architecture, 'load balancing' in devops, 'binary search' in algorithms. Domain is required: architecture, security, devops, sysdesign, datascience, algorithms, gamedev, embedded, reference, standards.",
    getGuideSchema.shape,
    async (input) => getGuide(getGuideSchema.parse(input))
  );

  server.tool(
    "add_library",
    "Add a new library to track and index. Use this only when search returns no results for a library you need. Starts background sync to fetch and index documentation.",
    addLibrarySchema.shape,
    async (input) => addLibrary(addLibrarySchema.parse(input))
  );

  server.tool(
    "list_libraries",
    "List all tracked libraries with their sync status, chunk count, and last update time.",
    {},
    async () => listLibraries()
  );

  server.tool(
    "update_library",
    "Re-fetch and re-index documentation for a specific library. Use when docs may be outdated.",
    updateLibrarySchema.shape,
    async (input) => updateLibrary(updateLibrarySchema.parse(input))
  );

  return server;
}

export async function startStdioServer(): Promise<void> {
  const server = createMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

export async function startHttpServer(port: number): Promise<void> {
  // Streamable HTTP transport for /mcp (protocol version 2025-11-25)
  const streamableServer = createMcpServer();
  const streamableTransport = new StreamableHTTPServerTransport({
    sessionIdGenerator: () => randomUUID(),
  });
  await streamableServer.connect(streamableTransport);

  // SSE transports indexed by session ID for /sse + /messages (protocol version 2024-11-05)
  const sseTransports: Record<string, SSEServerTransport> = {};

  function parseBody(req: IncomingMessage): Promise<string> {
    return new Promise((resolve, reject) => {
      let body = "";
      req.on("data", (chunk: Buffer) => { body += chunk.toString(); });
      req.on("end", () => resolve(body));
      req.on("error", reject);
    });
  }

  const httpServer = createServer(async (req: IncomingMessage, res: ServerResponse) => {
    const url = new URL(req.url ?? "/", `http://localhost:${port}`);
    const pathname = url.pathname;

    try {
      if (pathname === "/mcp") {
        // Streamable HTTP transport
        await streamableTransport.handleRequest(req, res);
      } else if (pathname === "/sse" && req.method === "GET") {
        // Legacy SSE: client opens SSE stream
        const transport = new SSEServerTransport("/messages", res);
        sseTransports[transport.sessionId] = transport;
        res.on("close", () => {
          delete sseTransports[transport.sessionId];
        });
        const server = createMcpServer();
        await server.connect(transport);
      } else if (pathname === "/messages" && req.method === "POST") {
        // Legacy SSE: client sends JSON-RPC messages
        const sessionId = url.searchParams.get("sessionId");
        const transport = sessionId ? sseTransports[sessionId] : undefined;
        if (!transport) {
          res.writeHead(400, { "Content-Type": "text/plain" });
          res.end("No transport found for sessionId");
          return;
        }
        const body = await parseBody(req);
        // Attach parsed body to request for the SDK
        (req as any).body = JSON.parse(body);
        await transport.handlePostMessage(req, res, (req as any).body);
      } else if (pathname === "/health") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ status: "ok", version: "0.1.0" }));
      } else {
        res.writeHead(404);
        res.end("Not found");
      }
    } catch (err) {
      process.stderr.write(`HTTP error: ${err}\n`);
      if (!res.headersSent) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Internal server error" }));
      }
    }
  });

  httpServer.listen(port, () => {
    process.stderr.write(`docpile HTTP server listening on http://localhost:${port}\n`);
    process.stderr.write(`  Streamable HTTP: POST /mcp\n`);
    process.stderr.write(`  Legacy SSE:      GET /sse + POST /messages\n`);
  });
}

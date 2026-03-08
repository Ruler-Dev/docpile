# docpile Usage Guide

How to get the most out of docpile in your daily coding workflow.

## Asking for Documentation

Once docpile is connected to your LLM client, you don't need special syntax. Just ask naturally:

### Get library documentation

```
"Show me the React hooks documentation"
"How do I use useEffect in React?"
"Get me the Prisma schema documentation"
"What's the Next.js App Router API?"
```

The LLM will automatically call `get_docs` with the right library and topic.

### Be specific for better results

```
# Vague (works, but broad results)
"Show me Express docs"

# Specific (targeted, better results)
"Show me Express middleware documentation"
"How does Express error handling work?"
"Get Express routing with parameters docs"
```

### Search for libraries

```
"What ORM libraries are available in docpile?"
"Search for state management libraries"
"Do you have documentation for Tailwind CSS?"
```

### Architecture and design patterns

```
"Get a guide about microservices patterns"
"Show me SOLID principles"
"Get a guide about event-driven architecture"
"What are the best practices for API design?"
```

### Security and pentesting

```
"Get nmap port scanning documentation"
"Show me OWASP cheat sheets about SQL injection"
"Get a security guide about privilege escalation"
```

## Tool-Specific Usage

### `get_docs` -- The main tool

This is what you'll use 90% of the time.

**Parameters:**
- `library` -- the library name (e.g., "react", "fastapi", "tailwindcss")
- `topic` -- what you want to know about (e.g., "hooks", "routing", "configuration")
- `tokens` -- how much documentation to return (default: 5000)

**Examples you can ask your LLM:**

```
"Use get_docs for react with topic 'hooks'"
"Get 10000 tokens of Next.js documentation about data fetching"
"Look up the Prisma documentation about relations"
```

**Tips:**
- Use specific topics for focused results
- Increase `tokens` (e.g., 10000) when you need comprehensive coverage
- Decrease `tokens` (e.g., 2000) for quick lookups or when using smaller context models

### `search` -- Find what's available

```
"Search docpile for libraries about testing"
"What Python web frameworks are in the database?"
"Find libraries related to authentication"
```

You can filter by domain:
```
"Search for security tools in docpile"
"Search for devops libraries"
```

### `list_libraries` -- See everything

```
"List all libraries in docpile"
"Show me what's synced in the documentation database"
```

### `add_library` -- Add new libraries on the fly

```
"Add the library axios/axios to docpile with doc URL https://axios-http.com/docs/intro"
"Add svelte with docs URL https://svelte.dev/docs"
```

The library is added and synced in the background. It'll be ready in a few seconds.

### `update_library` -- Refresh documentation

```
"Update the React documentation in docpile"
"Re-sync the Next.js docs"
```

### `get_guide` -- Cross-source knowledge

Use this for broad topics that span multiple sources:

```
"Get a guide about microservices patterns"
"Get a security guide about SQL injection"
"Get a guide about Kubernetes deployment strategies"
"Get a guide about binary search algorithms"
```

Available domains: `architecture`, `security`, `devops`, `sysdesign`, `datascience`, `algorithms`, `gamedev`, `embedded`, `reference`, `standards`

## Workflow Examples

### Starting a new project

```
You: "I'm starting a new Next.js project with Prisma and Tailwind.
      Show me the setup documentation for each."

LLM: [Calls get_docs for next.js topic:"getting started setup"]
     [Calls get_docs for prisma topic:"setup installation"]
     [Calls get_docs for tailwindcss topic:"installation configuration"]

     Here's how to set up each one...
```

### Debugging an issue

```
You: "I'm getting a hydration error in Next.js. Show me the relevant docs."

LLM: [Calls get_docs for next.js topic:"hydration error debugging"]

     Based on the Next.js documentation, hydration errors occur when...
```

### Learning a new library

```
You: "I want to learn Zustand for state management. Give me an overview."

LLM: [Calls get_docs for zustand topic:"getting started tutorial"]
     [Calls get_docs for zustand topic:"API reference stores"]

     Zustand is a lightweight state management library...
```

### Architecture decisions

```
You: "Should I use microservices or a monolith for this project?"

LLM: [Calls get_guide domain:"architecture" topic:"microservices vs monolith"]

     Based on the architecture documentation, here are the trade-offs...
```

### Security research

```
You: "I need to test this web app for SQL injection. What should I know?"

LLM: [Calls get_guide domain:"security" topic:"SQL injection"]
     [Calls get_docs for portswigger topic:"SQL injection"]

     Here are the key techniques and payloads...
```

## Pro Tips

1. **Let the LLM decide** -- You don't need to mention "docpile" or tool names. Just ask about documentation naturally. The LLM knows when to use the tools.

2. **Combine with code context** -- Ask for docs while showing your code:
   ```
   "Here's my React component. According to the docs, am I using useEffect correctly?"
   ```

3. **Chain documentation lookups** -- Ask for multiple libraries in one message:
   ```
   "Show me how to set up authentication with Next.js, Prisma, and NextAuth"
   ```

4. **Use guides alongside library docs** -- Mix both:
   ```
   "I'm building a REST API with Express. Show me the Express routing docs
    and also a guide about REST API design best practices"
   ```

5. **Docs update automatically** -- docpile checks for updates every 24 hours while the server is running. You can also ask your LLM: *"Update the React documentation"*

## Supported Content

docpile can scrape and index documentation from any source. Here are some examples of what you can index:

- **JavaScript/TypeScript**: React, Next.js, Vue, Svelte, Angular, Node.js, Deno, Bun
- **Python**: FastAPI, Django, Flask, PyTorch, TensorFlow, pandas, LangChain
- **Go**: Gin, Fiber, Echo, GORM, Cobra
- **Rust**: Tokio, Axum, Actix, Serde, Tauri
- **DevOps**: Docker, Kubernetes, Terraform, Ansible, Nginx
- **Databases**: PostgreSQL, MongoDB, Redis, Supabase, Prisma
- **AI/ML**: OpenAI, Anthropic, Hugging Face, LangChain, LlamaIndex
- **Security**: HackTricks, OWASP, Nmap, Metasploit, Burp Suite
- **Architecture**: Design Patterns, SOLID, DDD, Microservices, 12-Factor
- **Standards**: MDN Web Docs, RFCs, OpenAPI, ECMAScript
- And thousands more...

Need more? Just ask your LLM to add it:
```
"Add the library owner/repo to docpile with doc URL https://..."
```
It will be fetched and indexed automatically in the background.

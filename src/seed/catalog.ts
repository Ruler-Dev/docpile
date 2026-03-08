/**
 * Curated catalog of popular libraries across ecosystems.
 * This forms the base for pre-populating docpile so docs are available offline
 * from day one. Libraries are organized by ecosystem.
 *
 * The full catalog is generated from GitHub stars + npm/PyPI downloads.
 * This file contains the top ~200 hand-curated entries; the full 9k+ list
 * is generated via the `docpile catalog:generate` command from GitHub trending
 * + package registry APIs.
 */

export interface CatalogEntry {
  name: string;
  slug: string;
  docUrl?: string;
  ecosystem: string;
  priority: number; // 1=critical, 2=popular, 3=common
}

export const CATALOG: CatalogEntry[] = [
  // === JavaScript / TypeScript Frameworks ===
  { name: "React", slug: "facebook/react", docUrl: "https://react.dev/reference", ecosystem: "js", priority: 1 },
  { name: "Next.js", slug: "vercel/next.js", docUrl: "https://nextjs.org/docs", ecosystem: "js", priority: 1 },
  { name: "Vue", slug: "vuejs/vue", docUrl: "https://vuejs.org/guide", ecosystem: "js", priority: 1 },
  { name: "Nuxt", slug: "nuxt/nuxt", docUrl: "https://nuxt.com/docs", ecosystem: "js", priority: 1 },
  { name: "Svelte", slug: "sveltejs/svelte", docUrl: "https://svelte.dev/docs", ecosystem: "js", priority: 1 },
  { name: "SvelteKit", slug: "sveltejs/kit", docUrl: "https://svelte.dev/docs/kit", ecosystem: "js", priority: 2 },
  { name: "Angular", slug: "angular/angular", docUrl: "https://angular.dev/overview", ecosystem: "js", priority: 1 },
  { name: "Solid", slug: "solidjs/solid", docUrl: "https://docs.solidjs.com", ecosystem: "js", priority: 2 },
  { name: "Astro", slug: "withastro/astro", docUrl: "https://docs.astro.build", ecosystem: "js", priority: 2 },
  { name: "Remix", slug: "remix-run/remix", docUrl: "https://remix.run/docs", ecosystem: "js", priority: 2 },
  { name: "Qwik", slug: "QwikDev/qwik", docUrl: "https://qwik.dev/docs", ecosystem: "js", priority: 3 },

  // === JavaScript Runtime & Tooling ===
  { name: "Node.js", slug: "nodejs/node", docUrl: "https://nodejs.org/docs/latest/api", ecosystem: "js", priority: 1 },
  { name: "Deno", slug: "denoland/deno", docUrl: "https://docs.deno.com", ecosystem: "js", priority: 2 },
  { name: "Bun", slug: "oven-sh/bun", docUrl: "https://bun.sh/docs", ecosystem: "js", priority: 2 },
  { name: "TypeScript", slug: "microsoft/TypeScript", docUrl: "https://www.typescriptlang.org/docs", ecosystem: "js", priority: 1 },
  { name: "Vite", slug: "vitejs/vite", docUrl: "https://vite.dev/guide", ecosystem: "js", priority: 1 },
  { name: "esbuild", slug: "evanw/esbuild", docUrl: "https://esbuild.github.io", ecosystem: "js", priority: 2 },
  { name: "Turborepo", slug: "vercel/turborepo", docUrl: "https://turbo.build/repo/docs", ecosystem: "js", priority: 2 },
  { name: "Biome", slug: "biomejs/biome", docUrl: "https://biomejs.dev/guides", ecosystem: "js", priority: 2 },
  { name: "ESLint", slug: "eslint/eslint", docUrl: "https://eslint.org/docs/latest", ecosystem: "js", priority: 2 },
  { name: "Prettier", slug: "prettier/prettier", docUrl: "https://prettier.io/docs/en", ecosystem: "js", priority: 2 },

  // === Backend JS ===
  { name: "Express", slug: "expressjs/express", docUrl: "https://expressjs.com/en/guide", ecosystem: "js", priority: 1 },
  { name: "Fastify", slug: "fastify/fastify", docUrl: "https://fastify.dev/docs/latest", ecosystem: "js", priority: 2 },
  { name: "Hono", slug: "honojs/hono", docUrl: "https://hono.dev/docs", ecosystem: "js", priority: 2 },
  { name: "NestJS", slug: "nestjs/nest", docUrl: "https://docs.nestjs.com", ecosystem: "js", priority: 1 },
  { name: "tRPC", slug: "trpc/trpc", docUrl: "https://trpc.io/docs", ecosystem: "js", priority: 2 },
  { name: "Koa", slug: "koajs/koa", docUrl: "https://koajs.com", ecosystem: "js", priority: 3 },
  { name: "Socket.io", slug: "socketio/socket.io", docUrl: "https://socket.io/docs/v4", ecosystem: "js", priority: 2 },

  // === JS ORM & Database ===
  { name: "Prisma", slug: "prisma/prisma", docUrl: "https://www.prisma.io/docs", ecosystem: "js", priority: 1 },
  { name: "Drizzle ORM", slug: "drizzle-team/drizzle-orm", docUrl: "https://orm.drizzle.team/docs/overview", ecosystem: "js", priority: 1 },
  { name: "Sequelize", slug: "sequelize/sequelize", docUrl: "https://sequelize.org/docs/v6", ecosystem: "js", priority: 2 },
  { name: "TypeORM", slug: "typeorm/typeorm", docUrl: "https://typeorm.io", ecosystem: "js", priority: 2 },
  { name: "Mongoose", slug: "Automattic/mongoose", docUrl: "https://mongoosejs.com/docs/guide.html", ecosystem: "js", priority: 2 },
  { name: "Knex.js", slug: "knex/knex", docUrl: "https://knexjs.org/guide", ecosystem: "js", priority: 3 },

  // === State Management & Data Fetching ===
  { name: "TanStack Query", slug: "TanStack/query", docUrl: "https://tanstack.com/query/latest/docs", ecosystem: "js", priority: 1 },
  { name: "Zustand", slug: "pmndrs/zustand", docUrl: "https://docs.pmnd.rs/zustand", ecosystem: "js", priority: 1 },
  { name: "Redux Toolkit", slug: "reduxjs/toolkit", docUrl: "https://redux-toolkit.js.org/introduction/getting-started", ecosystem: "js", priority: 2 },
  { name: "Jotai", slug: "pmndrs/jotai", docUrl: "https://jotai.org/docs/introduction", ecosystem: "js", priority: 2 },
  { name: "SWR", slug: "vercel/swr", docUrl: "https://swr.vercel.app/docs", ecosystem: "js", priority: 2 },
  { name: "Pinia", slug: "vuejs/pinia", docUrl: "https://pinia.vuejs.org/core-concepts", ecosystem: "js", priority: 2 },
  { name: "XState", slug: "statelyai/xstate", docUrl: "https://xstate.js.org/docs", ecosystem: "js", priority: 3 },

  // === UI Libraries ===
  { name: "Tailwind CSS", slug: "tailwindlabs/tailwindcss", docUrl: "https://tailwindcss.com/docs", ecosystem: "css", priority: 1 },
  { name: "shadcn/ui", slug: "shadcn-ui/ui", docUrl: "https://ui.shadcn.com/docs", ecosystem: "js", priority: 1 },
  { name: "Radix UI", slug: "radix-ui/primitives", docUrl: "https://www.radix-ui.com/primitives/docs", ecosystem: "js", priority: 2 },
  { name: "Material UI", slug: "mui/material-ui", docUrl: "https://mui.com/material-ui/getting-started", ecosystem: "js", priority: 2 },
  { name: "Chakra UI", slug: "chakra-ui/chakra-ui", docUrl: "https://chakra-ui.com/docs/getting-started", ecosystem: "js", priority: 2 },
  { name: "Ant Design", slug: "ant-design/ant-design", docUrl: "https://ant.design/docs/react/introduce", ecosystem: "js", priority: 2 },
  { name: "Framer Motion", slug: "framer/motion", docUrl: "https://www.framer.com/motion", ecosystem: "js", priority: 2 },
  { name: "Three.js", slug: "mrdoob/three.js", docUrl: "https://threejs.org/docs", ecosystem: "js", priority: 2 },
  { name: "D3", slug: "d3/d3", docUrl: "https://d3js.org/getting-started", ecosystem: "js", priority: 2 },

  // === Testing ===
  { name: "Vitest", slug: "vitest-dev/vitest", docUrl: "https://vitest.dev/guide", ecosystem: "js", priority: 1 },
  { name: "Jest", slug: "jestjs/jest", docUrl: "https://jestjs.io/docs/getting-started", ecosystem: "js", priority: 1 },
  { name: "Playwright", slug: "microsoft/playwright", docUrl: "https://playwright.dev/docs/intro", ecosystem: "js", priority: 1 },
  { name: "Cypress", slug: "cypress-io/cypress", docUrl: "https://docs.cypress.io", ecosystem: "js", priority: 2 },
  { name: "Testing Library", slug: "testing-library/react-testing-library", docUrl: "https://testing-library.com/docs", ecosystem: "js", priority: 2 },
  { name: "Storybook", slug: "storybookjs/storybook", docUrl: "https://storybook.js.org/docs", ecosystem: "js", priority: 2 },

  // === Auth & Security ===
  { name: "NextAuth.js", slug: "nextauthjs/next-auth", docUrl: "https://next-auth.js.org/getting-started/introduction", ecosystem: "js", priority: 2 },
  { name: "Lucia", slug: "lucia-auth/lucia", docUrl: "https://lucia-auth.com", ecosystem: "js", priority: 2 },
  { name: "Passport.js", slug: "jaredhanson/passport", docUrl: "https://www.passportjs.org/docs", ecosystem: "js", priority: 2 },

  // === Validation & Schema ===
  { name: "Zod", slug: "colinhacks/zod", docUrl: "https://zod.dev", ecosystem: "js", priority: 1 },
  { name: "Yup", slug: "jquense/yup", docUrl: "https://github.com/jquense/yup", ecosystem: "js", priority: 3 },
  { name: "Joi", slug: "hapijs/joi", docUrl: "https://joi.dev/api", ecosystem: "js", priority: 3 },

  // === AI / ML JavaScript ===
  { name: "LangChain JS", slug: "langchain-ai/langchainjs", docUrl: "https://js.langchain.com/docs", ecosystem: "js", priority: 1 },
  { name: "Vercel AI SDK", slug: "vercel/ai", docUrl: "https://sdk.vercel.ai/docs", ecosystem: "js", priority: 1 },
  { name: "OpenAI Node", slug: "openai/openai-node", docUrl: "https://platform.openai.com/docs/libraries/node-js-library", ecosystem: "js", priority: 1 },
  { name: "MCP SDK", slug: "modelcontextprotocol/typescript-sdk", docUrl: "https://modelcontextprotocol.io/docs", ecosystem: "js", priority: 1 },

  // === Python - Web ===
  { name: "FastAPI", slug: "fastapi/fastapi", docUrl: "https://fastapi.tiangolo.com", ecosystem: "python", priority: 1 },
  { name: "Django", slug: "django/django", docUrl: "https://docs.djangoproject.com/en/5.0", ecosystem: "python", priority: 1 },
  { name: "Flask", slug: "pallets/flask", docUrl: "https://flask.palletsprojects.com/en/latest", ecosystem: "python", priority: 1 },
  { name: "Starlette", slug: "encode/starlette", docUrl: "https://www.starlette.io", ecosystem: "python", priority: 3 },

  // === Python - AI/ML ===
  { name: "LangChain", slug: "langchain-ai/langchain", docUrl: "https://python.langchain.com/docs", ecosystem: "python", priority: 1 },
  { name: "LlamaIndex", slug: "run-llama/llama_index", docUrl: "https://docs.llamaindex.ai/en/stable", ecosystem: "python", priority: 1 },
  { name: "OpenAI Python", slug: "openai/openai-python", docUrl: "https://platform.openai.com/docs/libraries/python-library", ecosystem: "python", priority: 1 },
  { name: "Anthropic Python", slug: "anthropics/anthropic-sdk-python", docUrl: "https://docs.anthropic.com/en/api", ecosystem: "python", priority: 1 },
  { name: "Hugging Face Transformers", slug: "huggingface/transformers", docUrl: "https://huggingface.co/docs/transformers", ecosystem: "python", priority: 1 },
  { name: "PyTorch", slug: "pytorch/pytorch", docUrl: "https://pytorch.org/docs/stable", ecosystem: "python", priority: 1 },
  { name: "TensorFlow", slug: "tensorflow/tensorflow", docUrl: "https://www.tensorflow.org/api_docs/python", ecosystem: "python", priority: 2 },
  { name: "scikit-learn", slug: "scikit-learn/scikit-learn", docUrl: "https://scikit-learn.org/stable/user_guide.html", ecosystem: "python", priority: 1 },
  { name: "CrewAI", slug: "crewAIInc/crewAI", docUrl: "https://docs.crewai.com", ecosystem: "python", priority: 2 },
  { name: "AutoGen", slug: "microsoft/autogen", docUrl: "https://microsoft.github.io/autogen/docs", ecosystem: "python", priority: 2 },

  // === Python - Data ===
  { name: "Pandas", slug: "pandas-dev/pandas", docUrl: "https://pandas.pydata.org/docs", ecosystem: "python", priority: 1 },
  { name: "NumPy", slug: "numpy/numpy", docUrl: "https://numpy.org/doc/stable", ecosystem: "python", priority: 1 },
  { name: "Polars", slug: "pola-rs/polars", docUrl: "https://docs.pola.rs", ecosystem: "python", priority: 2 },
  { name: "SQLAlchemy", slug: "sqlalchemy/sqlalchemy", docUrl: "https://docs.sqlalchemy.org/en/20", ecosystem: "python", priority: 1 },
  { name: "Pydantic", slug: "pydantic/pydantic", docUrl: "https://docs.pydantic.dev/latest", ecosystem: "python", priority: 1 },
  { name: "Celery", slug: "celery/celery", docUrl: "https://docs.celeryq.dev/en/stable", ecosystem: "python", priority: 2 },

  // === Python - Tools ===
  { name: "pytest", slug: "pytest-dev/pytest", docUrl: "https://docs.pytest.org/en/stable", ecosystem: "python", priority: 1 },
  { name: "Poetry", slug: "python-poetry/poetry", docUrl: "https://python-poetry.org/docs", ecosystem: "python", priority: 2 },
  { name: "Ruff", slug: "astral-sh/ruff", docUrl: "https://docs.astral.sh/ruff", ecosystem: "python", priority: 2 },
  { name: "uv", slug: "astral-sh/uv", docUrl: "https://docs.astral.sh/uv", ecosystem: "python", priority: 2 },

  // === Go ===
  { name: "Gin", slug: "gin-gonic/gin", docUrl: "https://gin-gonic.com/docs", ecosystem: "go", priority: 1 },
  { name: "Fiber", slug: "gofiber/fiber", docUrl: "https://docs.gofiber.io", ecosystem: "go", priority: 2 },
  { name: "Echo", slug: "labstack/echo", docUrl: "https://echo.labstack.com/docs", ecosystem: "go", priority: 2 },
  { name: "GORM", slug: "go-gorm/gorm", docUrl: "https://gorm.io/docs", ecosystem: "go", priority: 1 },
  { name: "Cobra", slug: "spf13/cobra", docUrl: "https://cobra.dev", ecosystem: "go", priority: 2 },

  // === Rust ===
  { name: "Tokio", slug: "tokio-rs/tokio", docUrl: "https://tokio.rs/tokio/tutorial", ecosystem: "rust", priority: 1 },
  { name: "Actix Web", slug: "actix/actix-web", docUrl: "https://actix.rs/docs", ecosystem: "rust", priority: 2 },
  { name: "Axum", slug: "tokio-rs/axum", docUrl: "https://docs.rs/axum/latest/axum", ecosystem: "rust", priority: 2 },
  { name: "Serde", slug: "serde-rs/serde", docUrl: "https://serde.rs", ecosystem: "rust", priority: 1 },
  { name: "Tauri", slug: "tauri-apps/tauri", docUrl: "https://v2.tauri.app/start", ecosystem: "rust", priority: 1 },

  // === DevOps / Infra ===
  { name: "Docker", slug: "docker/docs", docUrl: "https://docs.docker.com", ecosystem: "devops", priority: 1 },
  { name: "Kubernetes", slug: "kubernetes/kubernetes", docUrl: "https://kubernetes.io/docs", ecosystem: "devops", priority: 1 },
  { name: "Terraform", slug: "hashicorp/terraform", docUrl: "https://developer.hashicorp.com/terraform/docs", ecosystem: "devops", priority: 1 },
  { name: "Pulumi", slug: "pulumi/pulumi", docUrl: "https://www.pulumi.com/docs", ecosystem: "devops", priority: 2 },
  { name: "GitHub Actions", slug: "actions/runner", docUrl: "https://docs.github.com/en/actions", ecosystem: "devops", priority: 1 },

  // === Databases ===
  { name: "PostgreSQL", slug: "postgres/postgres", docUrl: "https://www.postgresql.org/docs/current", ecosystem: "db", priority: 1 },
  { name: "Redis", slug: "redis/redis", docUrl: "https://redis.io/docs", ecosystem: "db", priority: 1 },
  { name: "MongoDB", slug: "mongodb/mongo", docUrl: "https://www.mongodb.com/docs/manual", ecosystem: "db", priority: 1 },
  { name: "SQLite", slug: "sqlite/sqlite", docUrl: "https://www.sqlite.org/docs.html", ecosystem: "db", priority: 2 },
  { name: "Supabase", slug: "supabase/supabase", docUrl: "https://supabase.com/docs", ecosystem: "db", priority: 1 },
  { name: "Neon", slug: "neondatabase/neon", docUrl: "https://neon.tech/docs", ecosystem: "db", priority: 2 },
  { name: "Turso", slug: "tursodatabase/libsql", docUrl: "https://docs.turso.tech", ecosystem: "db", priority: 2 },

  // === Mobile ===
  { name: "React Native", slug: "facebook/react-native", docUrl: "https://reactnative.dev/docs/getting-started", ecosystem: "mobile", priority: 1 },
  { name: "Expo", slug: "expo/expo", docUrl: "https://docs.expo.dev", ecosystem: "mobile", priority: 1 },
  { name: "Flutter", slug: "flutter/flutter", docUrl: "https://docs.flutter.dev", ecosystem: "mobile", priority: 1 },
  { name: "Swift UI", slug: "apple/swift", docUrl: "https://developer.apple.com/documentation/swiftui", ecosystem: "mobile", priority: 2 },

  // === CMS / Content ===
  { name: "Strapi", slug: "strapi/strapi", docUrl: "https://docs.strapi.io", ecosystem: "js", priority: 2 },
  { name: "Payload CMS", slug: "payloadcms/payload", docUrl: "https://payloadcms.com/docs", ecosystem: "js", priority: 2 },
  { name: "Sanity", slug: "sanity-io/sanity", docUrl: "https://www.sanity.io/docs", ecosystem: "js", priority: 2 },
  { name: "Contentful", slug: "contentful/contentful.js", docUrl: "https://www.contentful.com/developers/docs", ecosystem: "js", priority: 3 },

  // === Architecture (special type) ===
  { name: "Design Patterns", slug: "_arch/design-patterns", docUrl: "https://refactoring.guru/design-patterns", ecosystem: "architecture", priority: 1 },
  { name: "SOLID Principles", slug: "_arch/solid", docUrl: "https://refactoring.guru/solid", ecosystem: "architecture", priority: 1 },
  { name: "Microservices", slug: "_arch/microservices", docUrl: "https://microservices.io/patterns", ecosystem: "architecture", priority: 1 },
  { name: "12-Factor App", slug: "_arch/12factor", docUrl: "https://12factor.net", ecosystem: "architecture", priority: 1 },
  { name: "OWASP Top 10", slug: "_arch/owasp", docUrl: "https://owasp.org/Top10", ecosystem: "architecture", priority: 1 },
  { name: "DDD", slug: "_arch/ddd", docUrl: "https://www.domainlanguage.com/ddd/reference", ecosystem: "architecture", priority: 2 },

  // === Security & Pentesting ===
  { name: "HackTricks", slug: "_sec/hacktricks", docUrl: "https://book.hacktricks.wiki", ecosystem: "security", priority: 1 },
  { name: "HackTricks Cloud", slug: "_sec/hacktricks-cloud", docUrl: "https://cloud.hacktricks.wiki", ecosystem: "security", priority: 1 },
  { name: "PortSwigger Web Security", slug: "_sec/portswigger", docUrl: "https://portswigger.net/web-security", ecosystem: "security", priority: 1 },
  { name: "Burp Suite", slug: "_sec/burpsuite", docUrl: "https://portswigger.net/burp/documentation", ecosystem: "security", priority: 1 },
  { name: "PayloadsAllTheThings", slug: "_sec/payloads", docUrl: "https://github.com/swisskyrepo/PayloadsAllTheThings", ecosystem: "security", priority: 1 },
  { name: "GTFOBins", slug: "_sec/gtfobins", docUrl: "https://gtfobins.github.io", ecosystem: "security", priority: 1 },
  { name: "LOLBAS", slug: "_sec/lolbas", docUrl: "https://lolbas-project.github.io", ecosystem: "security", priority: 1 },
  { name: "Ghidra", slug: "_sec/ghidra", docUrl: "https://github.com/NationalSecurityAgency/ghidra", ecosystem: "security", priority: 1 },
  { name: "OWASP Cheat Sheets", slug: "_sec/owasp-cheatsheets", docUrl: "https://cheatsheetseries.owasp.org", ecosystem: "security", priority: 1 },
  { name: "Nmap", slug: "_sec/nmap", docUrl: "https://nmap.org/book", ecosystem: "security", priority: 1 },
  { name: "Metasploit", slug: "_sec/metasploit", docUrl: "https://docs.metasploit.com", ecosystem: "security", priority: 1 },
  { name: "CyberChef", slug: "_sec/cyberchef", docUrl: "https://github.com/gchq/CyberChef", ecosystem: "security", priority: 2 },
  { name: "Hashcat", slug: "_sec/hashcat", docUrl: "https://hashcat.net/wiki", ecosystem: "security", priority: 2 },
  { name: "John the Ripper", slug: "_sec/john", docUrl: "https://www.openwall.com/john/doc", ecosystem: "security", priority: 2 },

  // === References / Cheatsheets ===
  { name: "Devhints.io", slug: "_ref/devhints", docUrl: "https://devhints.io", ecosystem: "reference", priority: 1 },
  { name: "tldr-pages", slug: "_ref/tldr", docUrl: "https://tldr.sh", ecosystem: "reference", priority: 1 },
  { name: "cheat.sh", slug: "_ref/cheatsh", docUrl: "https://cheat.sh", ecosystem: "reference", priority: 1 },
  { name: "QuickRef.me", slug: "_ref/quickref", docUrl: "https://quickref.me", ecosystem: "reference", priority: 1 },

  // === System Design ===
  { name: "System Design Primer", slug: "_sd/system-design-primer", docUrl: "https://github.com/donnemartin/system-design-primer", ecosystem: "sysdesign", priority: 1 },
  { name: "System Design 101 (ByteByteGo)", slug: "_sd/bytebytego", docUrl: "https://github.com/ByteByteGoHq/system-design-101", ecosystem: "sysdesign", priority: 1 },
  { name: "Awesome Scalability", slug: "_sd/scalability", docUrl: "https://github.com/binhnguyennus/awesome-scalability", ecosystem: "sysdesign", priority: 2 },
  { name: "Martin Fowler", slug: "_sd/fowler", docUrl: "https://martinfowler.com/articles", ecosystem: "sysdesign", priority: 1 },

  // === DevOps / SRE ===
  { name: "Google SRE Book", slug: "_ops/sre-book", docUrl: "https://sre.google/sre-book/table-of-contents/", ecosystem: "devops", priority: 1 },
  { name: "SRE Workbook", slug: "_ops/sre-workbook", docUrl: "https://sre.google/workbook/table-of-contents/", ecosystem: "devops", priority: 1 },
  { name: "Building Secure & Reliable Systems", slug: "_ops/sre-security", docUrl: "https://sre.google/static/pdf/building_secure_and_reliable_systems.pdf", ecosystem: "devops", priority: 2 },
  { name: "Kubernetes Docs", slug: "_ops/kubernetes", docUrl: "https://kubernetes.io/docs/", ecosystem: "devops", priority: 1 },
  { name: "Nginx Docs", slug: "_ops/nginx", docUrl: "https://nginx.org/en/docs/", ecosystem: "devops", priority: 1 },
  { name: "Caddy Docs", slug: "_ops/caddy", docUrl: "https://caddyserver.com/docs/", ecosystem: "devops", priority: 2 },
  { name: "Traefik Docs", slug: "_ops/traefik", docUrl: "https://doc.traefik.io/traefik/", ecosystem: "devops", priority: 2 },

  // === Algorithms & Competitive Programming ===
  { name: "CP Algorithms", slug: "_algo/cp-algorithms", docUrl: "https://cp-algorithms.com", ecosystem: "algorithms", priority: 1 },
  { name: "CP Handbook (CPHB)", slug: "_algo/cphb", docUrl: "https://github.com/pllk/cphb", ecosystem: "algorithms", priority: 1 },
  { name: "TheAlgorithms Python", slug: "_algo/thealgorithms-py", docUrl: "https://github.com/TheAlgorithms/Python", ecosystem: "algorithms", priority: 1 },
  { name: "TheAlgorithms Java", slug: "_algo/thealgorithms-java", docUrl: "https://github.com/TheAlgorithms/Java", ecosystem: "algorithms", priority: 2 },
  { name: "Big-O Cheat Sheet", slug: "_algo/bigocheatsheet", docUrl: "https://bigocheatsheet.com", ecosystem: "algorithms", priority: 1 },

  // === Data Science / ML / AI ===
  { name: "scikit-learn User Guide", slug: "_ds/scikit-learn", docUrl: "https://scikit-learn.org/stable/user_guide.html", ecosystem: "datascience", priority: 1 },
  { name: "PyTorch Tutorials", slug: "_ds/pytorch-tutorials", docUrl: "https://pytorch.org/tutorials/", ecosystem: "datascience", priority: 1 },
  { name: "TensorFlow Guides", slug: "_ds/tensorflow", docUrl: "https://www.tensorflow.org/guide", ecosystem: "datascience", priority: 1 },
  { name: "HuggingFace Transformers Docs", slug: "_ds/huggingface", docUrl: "https://huggingface.co/docs/transformers/", ecosystem: "datascience", priority: 1 },
  { name: "ML Engineering Book", slug: "_ds/ml-engineering", docUrl: "https://github.com/stas00/ml-engineering", ecosystem: "datascience", priority: 2 },
  { name: "Prompt Engineering Guide", slug: "_ds/prompting", docUrl: "https://github.com/dair-ai/Prompt-Engineering-Guide", ecosystem: "datascience", priority: 1 },
  { name: "OpenAI Cookbook", slug: "_ds/openai-cookbook", docUrl: "https://github.com/openai/openai-cookbook", ecosystem: "datascience", priority: 1 },

  // === Game Development ===
  { name: "Godot Docs", slug: "_game/godot", docUrl: "https://docs.godotengine.org/en/stable/", ecosystem: "gamedev", priority: 1 },
  { name: "Bevy Book", slug: "_game/bevy", docUrl: "https://bevyengine.org/learn/", ecosystem: "gamedev", priority: 2 },
  { name: "Game Programming Patterns", slug: "_game/patterns", docUrl: "https://gameprogrammingpatterns.com/", ecosystem: "gamedev", priority: 1 },
  { name: "LearnOpenGL", slug: "_game/learnopengl", docUrl: "https://learnopengl.com/", ecosystem: "gamedev", priority: 1 },
  { name: "Book of Shaders", slug: "_game/shaders", docUrl: "https://thebookofshaders.com/", ecosystem: "gamedev", priority: 1 },

  // === Embedded / IoT / Low-Level ===
  { name: "Arduino Reference", slug: "_hw/arduino", docUrl: "https://www.arduino.cc/reference/en/", ecosystem: "embedded", priority: 1 },
  { name: "ESP-IDF Docs", slug: "_hw/esp-idf", docUrl: "https://docs.espressif.com/projects/esp-idf/", ecosystem: "embedded", priority: 1 },
  { name: "PlatformIO Docs", slug: "_hw/platformio", docUrl: "https://docs.platformio.org/en/latest/", ecosystem: "embedded", priority: 2 },
  { name: "FreeRTOS Docs", slug: "_hw/freertos", docUrl: "https://www.freertos.org/Documentation/", ecosystem: "embedded", priority: 1 },
  { name: "Zephyr Docs", slug: "_hw/zephyr", docUrl: "https://docs.zephyrproject.org/latest/", ecosystem: "embedded", priority: 2 },
  { name: "OSDev Wiki", slug: "_hw/osdev", docUrl: "https://wiki.osdev.org/", ecosystem: "embedded", priority: 1 },
  { name: "cppreference.com", slug: "_hw/cppreference", docUrl: "https://en.cppreference.com/w/", ecosystem: "embedded", priority: 1 },
  { name: "LLVM Docs", slug: "_hw/llvm", docUrl: "https://llvm.org/docs/", ecosystem: "embedded", priority: 2 },

  // === Standards / RFCs / Specs ===
  { name: "RFC HTTP Semantics (9110-9114)", slug: "_std/rfc-http", docUrl: "https://www.rfc-editor.org/rfc/rfc9110", ecosystem: "standards", priority: 1 },
  { name: "RFC WebSocket (6455)", slug: "_std/rfc-websocket", docUrl: "https://www.rfc-editor.org/rfc/rfc6455", ecosystem: "standards", priority: 2 },
  { name: "RFC TLS 1.3 (8446)", slug: "_std/rfc-tls", docUrl: "https://www.rfc-editor.org/rfc/rfc8446", ecosystem: "standards", priority: 2 },
  { name: "RFC OAuth 2.0 (6749/6750)", slug: "_std/rfc-oauth", docUrl: "https://www.rfc-editor.org/rfc/rfc6749", ecosystem: "standards", priority: 1 },
  { name: "RFC JWT (7519)", slug: "_std/rfc-jwt", docUrl: "https://www.rfc-editor.org/rfc/rfc7519", ecosystem: "standards", priority: 1 },
  { name: "RFC Network (TCP/UDP/DNS)", slug: "_std/rfc-network", docUrl: "https://www.rfc-editor.org/rfc/rfc793", ecosystem: "standards", priority: 2 },
  { name: "RFC SMTP (5321)", slug: "_std/rfc-smtp", docUrl: "https://www.rfc-editor.org/rfc/rfc5321", ecosystem: "standards", priority: 2 },
  { name: "RFC JSON (8259)", slug: "_std/rfc-json", docUrl: "https://www.rfc-editor.org/rfc/rfc8259", ecosystem: "standards", priority: 2 },
  { name: "RFC URI (3986)", slug: "_std/rfc-uri", docUrl: "https://www.rfc-editor.org/rfc/rfc3986", ecosystem: "standards", priority: 2 },
  { name: "Google API Design Guide", slug: "_std/google-api-guide", docUrl: "https://cloud.google.com/apis/design", ecosystem: "standards", priority: 1 },
  { name: "Microsoft REST Guidelines", slug: "_std/ms-rest", docUrl: "https://github.com/microsoft/api-guidelines", ecosystem: "standards", priority: 1 },
  { name: "OpenAPI 3.1 Spec", slug: "_std/openapi", docUrl: "https://github.com/OAI/OpenAPI-Specification", ecosystem: "standards", priority: 1 },
  { name: "ECMAScript Spec", slug: "_std/ecmascript", docUrl: "https://tc39.es/ecma262/", ecosystem: "standards", priority: 2 },
  { name: "TC39 Proposals", slug: "_std/tc39-proposals", docUrl: "https://github.com/tc39/proposals", ecosystem: "standards", priority: 2 },
  { name: "Rust Reference", slug: "_std/rust-reference", docUrl: "https://doc.rust-lang.org/reference/", ecosystem: "standards", priority: 1 },
  { name: "Rustonomicon", slug: "_std/rustonomicon", docUrl: "https://doc.rust-lang.org/nomicon/", ecosystem: "standards", priority: 2 },
  { name: "Go Spec", slug: "_std/go-spec", docUrl: "https://go.dev/ref/spec", ecosystem: "standards", priority: 2 },
  { name: "Effective Go", slug: "_std/effective-go", docUrl: "https://go.dev/doc/effective_go", ecosystem: "standards", priority: 1 },
  { name: "MDN JavaScript Reference", slug: "_std/mdn-js", docUrl: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/", ecosystem: "standards", priority: 1 },
  { name: "MDN Web APIs", slug: "_std/mdn-webapi", docUrl: "https://developer.mozilla.org/en-US/docs/Web/API/", ecosystem: "standards", priority: 1 },
  { name: "MDN HTTP", slug: "_std/mdn-http", docUrl: "https://developer.mozilla.org/en-US/docs/Web/HTTP/", ecosystem: "standards", priority: 1 },
  { name: "MDN CSS", slug: "_std/mdn-css", docUrl: "https://developer.mozilla.org/en-US/docs/Web/CSS/", ecosystem: "standards", priority: 2 },
  { name: "MDN HTML Elements", slug: "_std/mdn-html", docUrl: "https://developer.mozilla.org/en-US/docs/Web/HTML/Element/", ecosystem: "standards", priority: 2 },
];

export function getCatalogByPriority(maxPriority = 3): CatalogEntry[] {
  return CATALOG.filter((e) => e.priority <= maxPriority);
}

export function getCatalogByEcosystem(ecosystem: string): CatalogEntry[] {
  return CATALOG.filter((e) => e.ecosystem === ecosystem);
}

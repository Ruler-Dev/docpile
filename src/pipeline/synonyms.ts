/**
 * Static synonym map for common programming abbreviations.
 * Only terms <= 5 characters are expanded to avoid over-expansion.
 */

const SYNONYMS: Record<string, string[]> = {
  auth: ["authentication", "authorization", "login", "oauth"],
  db: ["database", "sql", "query"],
  config: ["configuration", "settings", "setup"],
  nav: ["navigation", "routing", "router"],
  err: ["error", "exception", "throw"],
  async: ["asynchronous", "promise", "await"],
  dep: ["dependency", "dependencies", "package"],
  env: ["environment", "variable", "dotenv"],
  msg: ["message", "messaging", "event"],
  req: ["request", "http", "fetch"],
  res: ["response", "reply", "result"],
  fn: ["function", "method", "callback"],
  arg: ["argument", "parameter", "param"],
  attr: ["attribute", "property", "prop"],
  val: ["value", "data", "payload"],
  dir: ["directory", "folder", "path"],
  cmd: ["command", "cli", "terminal"],
  pkg: ["package", "module", "bundle"],
  lib: ["library", "framework", "sdk"],
  repo: ["repository", "git", "remote"],
  impl: ["implementation", "implement"],
  init: ["initialize", "initialization", "setup"],
  iter: ["iterator", "iterable", "loop"],
  alloc: ["allocation", "memory", "heap"],
  buf: ["buffer", "stream", "bytes"],
  conn: ["connection", "connect", "socket"],
  ctx: ["context", "scope", "state"],
  del: ["delete", "remove", "destroy"],
  desc: ["description", "describe", "summary"],
  doc: ["documentation", "docs", "readme"],
  exec: ["execute", "run", "invoke"],
  ext: ["extension", "plugin", "addon"],
  fmt: ["format", "formatter", "formatting"],
  gen: ["generate", "generator", "create"],
  idx: ["index", "indices", "position"],
  info: ["information", "details", "metadata"],
  log: ["logging", "logger", "debug"],
  mgr: ["manager", "handler", "controller"],
  mid: ["middleware", "interceptor", "filter"],
  obj: ["object", "instance", "entity"],
  opt: ["option", "optional", "flag"],
  perf: ["performance", "benchmark", "profiling"],
  ref: ["reference", "pointer", "link"],
  reg: ["register", "registry", "registration"],
  sec: ["security", "secure", "encryption"],
  srv: ["server", "service", "daemon"],
  str: ["string", "text", "char"],
  sync: ["synchronous", "synchronize", "blocking"],
  tpl: ["template", "templating", "layout"],
  util: ["utility", "utilities", "helper"],
  var: ["variable", "variables", "declaration"],
  ws: ["websocket", "realtime", "socket"],
  api: ["endpoint", "rest", "graphql"],
  cli: ["command", "terminal", "shell"],
  css: ["stylesheet", "styles", "styling"],
  dom: ["document", "element", "node"],
  io: ["input", "output", "stream"],
  os: ["operating", "system", "platform"],
  ui: ["interface", "component", "widget"],
  ux: ["experience", "usability", "design"],
};

/**
 * Expand short terms (<=5 chars) using the synonym map.
 * Returns the original terms plus any synonym expansions.
 */
export function expandSynonyms(terms: string[]): string[] {
  const expanded = new Set(terms);
  for (const term of terms) {
    if (term.length <= 5) {
      const synonyms = SYNONYMS[term.toLowerCase()];
      if (synonyms) {
        for (const syn of synonyms) {
          expanded.add(syn);
        }
      }
    }
  }
  return [...expanded];
}

import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const libraries = sqliteTable("libraries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  version: text("version"),
  source: text("source", { enum: ["scraped", "github"] }),
  type: text("type", { enum: [
    "library", "architecture", "security",
    "devops", "sysdesign", "datascience", "algorithms",
    "gamedev", "embedded", "reference", "standards"
  ] }).notNull().default("library"),
  docUrl: text("doc_url"),
  lastUpdated: integer("last_updated", { mode: "timestamp" }),
  status: text("status", { enum: ["pending", "synced", "error"] }).notNull().default("pending"),
  platforms: text("platforms"),
  category: text("category"),
  pubScore: integer("pub_score"),
  popularity: integer("popularity"),
});

export const chunks = sqliteTable("chunks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  libraryId: integer("library_id")
    .notNull()
    .references(() => libraries.id, { onDelete: "cascade" }),
  title: text("title"),
  content: text("content").notNull(),
  codeBlocks: text("code_blocks"),
  sourceUrl: text("source_url"),
  section: text("section"),
  tokenCount: integer("token_count"),
  chunkIndex: integer("chunk_index"),
});

export type Library = typeof libraries.$inferSelect;
export type NewLibrary = typeof libraries.$inferInsert;
export type Chunk = typeof chunks.$inferSelect;
export type NewChunk = typeof chunks.$inferInsert;

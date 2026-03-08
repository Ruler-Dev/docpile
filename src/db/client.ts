import Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import * as schema from "./schema.js";

let db: BetterSQLite3Database<typeof schema> | null = null;
let rawDb: Database.Database | null = null;

export function getDb(): BetterSQLite3Database<typeof schema> {
  if (!db) {
    throw new Error("Database not initialized. Call initDb() first.");
  }
  return db;
}

export function getRawDb(): Database.Database {
  if (!rawDb) {
    throw new Error("Database not initialized. Call initDb() first.");
  }
  return rawDb;
}

export function initDb(dbPath: string): BetterSQLite3Database<typeof schema> {
  if (db) return db;

  mkdirSync(dirname(dbPath), { recursive: true });

  rawDb = new Database(dbPath);
  rawDb.pragma("journal_mode = WAL");
  rawDb.pragma("foreign_keys = ON");

  db = drizzle(rawDb, { schema });
  return db;
}

export function closeDb(): void {
  if (rawDb) {
    rawDb.close();
    rawDb = null;
    db = null;
  }
}

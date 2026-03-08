import { getRawDb } from "./client.js";

const VALID_SOURCES = "'scraped', 'github'";
const VALID_TYPES = "'library', 'architecture', 'security', 'devops', 'sysdesign', 'datascience', 'algorithms', 'gamedev', 'embedded', 'reference', 'standards'";

const LIBRARIES_SCHEMA = `
  CREATE TABLE libraries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    version TEXT,
    source TEXT CHECK(source IN (${VALID_SOURCES})),
    type TEXT NOT NULL DEFAULT 'library' CHECK(type IN (${VALID_TYPES})),
    doc_url TEXT,
    last_updated INTEGER,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'synced', 'error')),
    platforms TEXT,
    category TEXT,
    pub_score INTEGER,
    popularity INTEGER
  )
`;

export function runMigrations(): void {
  const db = getRawDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS libraries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      version TEXT,
      source TEXT CHECK(source IN (${VALID_SOURCES})),
      type TEXT NOT NULL DEFAULT 'library' CHECK(type IN (${VALID_TYPES})),
      doc_url TEXT,
      last_updated INTEGER,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'synced', 'error')),
      platforms TEXT,
      category TEXT,
      pub_score INTEGER,
      popularity INTEGER
    );

    CREATE TABLE IF NOT EXISTS chunks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      library_id INTEGER NOT NULL REFERENCES libraries(id) ON DELETE CASCADE,
      title TEXT,
      content TEXT NOT NULL,
      code_blocks TEXT,
      source_url TEXT,
      section TEXT,
      token_count INTEGER,
      chunk_index INTEGER
    );

    CREATE INDEX IF NOT EXISTS idx_chunks_library_id ON chunks(library_id);
    CREATE INDEX IF NOT EXISTS idx_libraries_slug ON libraries(slug);
  `);

  // FTS5 virtual table
  const ftsExists = db
    .prepare(
      "SELECT name FROM sqlite_master WHERE type='table' AND name='chunks_fts'"
    )
    .get();

  if (!ftsExists) {
    db.exec(`
      CREATE VIRTUAL TABLE chunks_fts USING fts5(
        title,
        content,
        section,
        content=chunks,
        content_rowid=id,
        tokenize='porter unicode61'
      );
    `);

    // Triggers to keep FTS in sync
    db.exec(`
      CREATE TRIGGER IF NOT EXISTS chunks_ai AFTER INSERT ON chunks BEGIN
        INSERT INTO chunks_fts(rowid, title, content, section)
        VALUES (new.id, new.title, new.content, new.section);
      END;

      CREATE TRIGGER IF NOT EXISTS chunks_ad AFTER DELETE ON chunks BEGIN
        INSERT INTO chunks_fts(chunks_fts, rowid, title, content, section)
        VALUES ('delete', old.id, old.title, old.content, old.section);
      END;

      CREATE TRIGGER IF NOT EXISTS chunks_au AFTER UPDATE ON chunks BEGIN
        INSERT INTO chunks_fts(chunks_fts, rowid, title, content, section)
        VALUES ('delete', old.id, old.title, old.content, old.section);
        INSERT INTO chunks_fts(rowid, title, content, section)
        VALUES (new.id, new.title, new.content, new.section);
      END;
    `);
  }

  // FTS5 virtual table for libraries search
  const libsFtsExists = db
    .prepare(
      "SELECT name FROM sqlite_master WHERE type='table' AND name='libraries_fts'"
    )
    .get();

  if (!libsFtsExists) {
    db.exec(`
      CREATE VIRTUAL TABLE libraries_fts USING fts5(
        name,
        slug,
        category,
        content=libraries,
        content_rowid=id,
        tokenize='porter unicode61'
      );
    `);

    db.exec(`
      CREATE TRIGGER IF NOT EXISTS libraries_ai AFTER INSERT ON libraries BEGIN
        INSERT INTO libraries_fts(rowid, name, slug, category)
        VALUES (new.id, new.name, new.slug, new.category);
      END;

      CREATE TRIGGER IF NOT EXISTS libraries_ad AFTER DELETE ON libraries BEGIN
        INSERT INTO libraries_fts(libraries_fts, rowid, name, slug, category)
        VALUES ('delete', old.id, old.name, old.slug, old.category);
      END;

      CREATE TRIGGER IF NOT EXISTS libraries_au AFTER UPDATE ON libraries BEGIN
        INSERT INTO libraries_fts(libraries_fts, rowid, name, slug, category)
        VALUES ('delete', old.id, old.name, old.slug, old.category);
        INSERT INTO libraries_fts(rowid, name, slug, category)
        VALUES (new.id, new.name, new.slug, new.category);
      END;
    `);

    // Populate FTS from existing data
    db.exec(`
      INSERT INTO libraries_fts(rowid, name, slug, category)
      SELECT id, name, slug, category FROM libraries;
    `);
  }

  // Migration: add columns if missing
  const colCheck = db
    .prepare(
      "SELECT COUNT(*) as cnt FROM pragma_table_info('libraries') WHERE name = 'platforms'"
    )
    .get() as { cnt: number };

  if (colCheck.cnt === 0) {
    db.exec(`
      ALTER TABLE libraries ADD COLUMN platforms TEXT;
      ALTER TABLE libraries ADD COLUMN category TEXT;
      ALTER TABLE libraries ADD COLUMN pub_score INTEGER;
      ALTER TABLE libraries ADD COLUMN popularity INTEGER;
    `);
  }

  // Migration: update CHECK constraints if outdated
  const currentSchema = db
    .prepare(
      "SELECT sql FROM sqlite_master WHERE type='table' AND name='libraries'"
    )
    .get() as { sql: string } | undefined;

  if (currentSchema?.sql) {
    const sql = currentSchema.sql;
    const needsMigration =
      !sql.includes("'github'") ||
      !sql.includes("'devops'") ||
      !sql.includes("'standards'");

    if (needsMigration) {
      db.exec(`
        DROP TABLE IF EXISTS libraries_new;
        ${LIBRARIES_SCHEMA};
        INSERT INTO libraries_new SELECT id, name, slug, version, source, type, doc_url, last_updated, status, platforms, category, pub_score, popularity FROM libraries;
        DROP TABLE libraries;
        ALTER TABLE libraries_new RENAME TO libraries;
        CREATE INDEX IF NOT EXISTS idx_libraries_slug ON libraries(slug);
      `);
    }
  }
}

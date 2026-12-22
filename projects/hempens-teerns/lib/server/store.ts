import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

let connection: DatabaseSync | undefined;

export function db() {
  if (connection) return connection;
  const path = process.env.DORP_DB || ".data/platform.sqlite";
  if (path !== ":memory:")
    mkdirSync(dirname(resolve(path)), { recursive: true, mode: 0o700 });
  const sql = new DatabaseSync(path);
  sql.exec(`
    PRAGMA busy_timeout = 5000;
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA secure_delete = ON;
    CREATE TABLE IF NOT EXISTS accounts (
      email TEXT PRIMARY KEY, hash TEXT NOT NULL, role TEXT NOT NULL, club TEXT NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY, email TEXT NOT NULL REFERENCES accounts(email) ON DELETE CASCADE,
      expires INTEGER NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS session_expiry ON sessions(expires);
    CREATE TABLE IF NOT EXISTS content (
      kind TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL CHECK(json_valid(data)),
      status TEXT NOT NULL CHECK(status IN ('draft','public','archive')),
      publish TEXT NOT NULL, version INTEGER NOT NULL, PRIMARY KEY(kind,id)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS requests (
      id TEXT PRIMARY KEY, type TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL,
      message TEXT NOT NULL, date TEXT NOT NULL, time TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open', created INTEGER NOT NULL
    ) STRICT;
    CREATE UNIQUE INDEX IF NOT EXISTS reserved ON requests(date,time)
      WHERE type='reservering' AND status='akkoord';
    CREATE TABLE IF NOT EXISTS limits (
      key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL
    ) STRICT;
  `);
  connection = sql;
  return sql;
}

export function atomic<T>(operation: () => T) {
  db().exec("BEGIN IMMEDIATE");
  try {
    const result = operation();
    db().exec("COMMIT");
    return result;
  } catch (error) {
    db().exec("ROLLBACK");
    throw error;
  }
}

export class Problem extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}

export function check(
  value: unknown,
  message = "Geen toegang.",
  status = 403,
): asserts value {
  if (!value) throw new Problem(message, status);
}

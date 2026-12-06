import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import Database from "better-sqlite3";
import { migrate } from "./migrate.js";
import { seed } from "./seed.js";

export type Db = Database.Database;

/** Open a database, apply migrations and seed it if empty. Use ":memory:" in tests. */
export function openDb(path: string): Db {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const db = new Database(path);
  db.pragma("foreign_keys = ON");
  migrate(db);
  seed(db);
  return db;
}

export const DB_PATH = process.env.DATABASE_PATH ?? "data/agentclinic.db";

let shared: Db | undefined;
export function getDb(): Db {
  return (shared ??= openDb(DB_PATH));
}

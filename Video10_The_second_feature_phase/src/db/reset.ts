import { rmSync } from "node:fs";
import { DB_PATH, openDb } from "./index.js";

if (process.env.NODE_ENV === "production") {
  console.error("Refusing to reset the database when NODE_ENV=production.");
  process.exit(1);
}

try {
  for (const suffix of ["", "-wal", "-shm"]) rmSync(DB_PATH + suffix, { force: true });
} catch (err) {
  console.error(`Could not delete ${DB_PATH}. Stop the dev server and try again.\n`, err);
  process.exit(1);
}
openDb(DB_PATH).close();
console.log(`Database reset and seeded at ${DB_PATH}`);

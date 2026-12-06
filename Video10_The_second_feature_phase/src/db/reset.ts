import { rmSync } from "node:fs";
import { DB_PATH, openDb } from "./index";

for (const suffix of ["", "-wal", "-shm"]) rmSync(DB_PATH + suffix, { force: true });
openDb(DB_PATH).close();
console.log(`Database reset and seeded at ${DB_PATH}`);

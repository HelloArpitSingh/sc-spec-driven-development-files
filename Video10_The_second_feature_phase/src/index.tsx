import { serve } from "@hono/node-server";
import app from "./app.js";
import { getDb } from "./db/index.js";

// Open the database (runs migrations and seeds) at boot so failures surface immediately.
getDb();

serve({ fetch: app.fetch, port: Number(process.env.PORT ?? 3000) }, (info) => {
  console.log(`Server running at http://localhost:${info.port}`);
});

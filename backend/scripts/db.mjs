// Local development PostgreSQL (no system install needed). Not for production.
import EmbeddedPostgres from "embedded-postgres";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const databaseDir = fileURLToPath(new URL("../../.pgdata", import.meta.url));

export async function startDb() {
  const pg = new EmbeddedPostgres({
    databaseDir, user: "postgres", password: "postgres", port: 5433, persistent: true,
    initdbFlags: ["--encoding=UTF8", "--locale=C"],
  });
  if (!existsSync(`${databaseDir}/PG_VERSION`)) await pg.initialise();
  await pg.start();
  await pg.createDatabase("naturebliss").catch(() => {});
  return pg;
}

if (process.argv[1]?.endsWith("db.mjs")) {
  await startDb();
  console.log("PostgreSQL ready on port 5433. Press Ctrl+C to stop.");
  setInterval(() => {}, 1 << 30);
}

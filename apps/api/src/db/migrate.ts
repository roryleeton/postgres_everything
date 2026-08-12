import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";

/**
 * Standalone CLI entry point that applies pending Drizzle migrations from
 * `./src/db/migrations` against `DATABASE_URL` (or a local default), then
 * closes the connection pool. Run via `db:migrate`; not part of Nest's DI graph.
 *
 * @returns Resolves once migrations have been applied and the pool is closed.
 */
async function main() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL ?? "postgresql://app:app@localhost:5432/app",
  });
  const db = drizzle(pool);

  await migrate(db, { migrationsFolder: "./src/db/migrations" });
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

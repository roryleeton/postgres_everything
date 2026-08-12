import { Global, Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { drizzle, NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

/** Injection token for the Drizzle database instance. Use with `@Inject(DB)`. */
export const DB = Symbol("DB");

/** Type of the Drizzle database instance provided under the {@link DB} token, typed against the app's schema. */
export type Db = NodePgDatabase<typeof schema>;

/**
 * Global Nest module that provides the Drizzle {@link Db} instance under
 * the {@link DB} token, backed by a `pg.Pool` built from `DATABASE_URL`.
 * Being `@Global()`, any module can `@Inject(DB)` without importing this
 * module directly.
 */
@Global()
@Module({
  providers: [
    {
      provide: DB,
      inject: [ConfigService],
      /**
       * Builds the Drizzle database instance for dependency injection.
       *
       * @param config - Nest config service used to read `DATABASE_URL`.
       * @returns A Drizzle instance wrapping a `pg.Pool` connected to `DATABASE_URL`.
       * @throws If `DATABASE_URL` is not set (via `ConfigService.getOrThrow`).
       */
      useFactory: (config: ConfigService): Db => {
        const pool = new Pool({ connectionString: config.getOrThrow<string>("DATABASE_URL") });
        return drizzle(pool, { schema });
      },
    },
  ],
  exports: [DB],
})
export class DbModule {}

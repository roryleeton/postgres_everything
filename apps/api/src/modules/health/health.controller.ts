import { Controller, Get, Inject } from "@nestjs/common";
import { sql } from "drizzle-orm";
import type { HealthResponse } from "@postgres-everything/shared";
import { DB, type Db } from "../../db/db.module";

@Controller("health")
export class HealthController {
  constructor(@Inject(DB) private readonly db: Db) {}

  @Get()
  async check(): Promise<HealthResponse> {
    try {
      const { rows } = await this.db.execute<{ version: string }>(sql`select version()`);
      return { status: "ok", database: { connected: true, version: rows[0]?.version ?? null }, error: null };
    } catch (err) {
      return {
        status: "error",
        database: { connected: false, version: null },
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }
}

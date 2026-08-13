import { Inject, Injectable } from "@nestjs/common";
import { asc, sql } from "drizzle-orm";
import type {
  Product,
  ProductListResponse,
  ProductSuggestion,
} from "@postgres-everything/shared";
import { DB, type Db } from "../../db/db.module";
import { products } from "../../db/schema";

/**
 * `ts_rank` weights, given in the order `{D, C, B, A}` (reverse alphabetical).
 * Mirrors the weights the `products_set_search_fields` trigger assigns in
 * migration 0008: a name hit outranks a category hit, which outranks an
 * attribute hit, which outranks a description hit.
 */
const TS_RANK_WEIGHTS = sql`'{0.1, 0.2, 0.4, 1.0}'`;

/** Provides paginated reads of and search over the `products` table for {@link ProductsController}. */
@Injectable()
export class ProductsService {
  constructor(@Inject(DB) private readonly db: Db) {}

  /**
   * Fetches one page of products, ordered by id, along with pagination metadata.
   * Runs the page query and a total `count(*)` in parallel.
   *
   * @param page - 1-indexed page number.
   * @param pageSize - Number of products per page.
   * @returns The page of products plus `page`, `pageSize`, `total`, and `totalPages`.
   */
  async findPage(page: number, pageSize: number): Promise<ProductListResponse> {
    const offset = (page - 1) * pageSize;

    // Columns are listed explicitly rather than using a bare `select()` so the
    // derived `search_vector`/`search_text` columns aren't dragged over the wire.
    const [rows, totalRows] = await Promise.all([
      this.db
        .select({
          id: products.id,
          name: products.name,
          description: products.description,
          price: products.price,
          category: products.category,
          attributes: products.attributes,
        })
        .from(products)
        .orderBy(asc(products.id))
        .limit(pageSize)
        .offset(offset),
      this.db.select({ total: sql<number>`count(*)::int` }).from(products),
    ]);

    const total = totalRows[0]?.total ?? 0;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));

    return {
      data: rows.map(
        (row): Product => ({
          id: row.id,
          name: row.name,
          description: row.description,
          price: row.price,
          category: row.category,
          attributes: row.attributes as Product["attributes"],
        }),
      ),
      page,
      pageSize,
      total,
      totalPages,
    };
  }

  /**
   * Searches products by name, category, attributes and description, ranked by
   * relevance. Intended for autocomplete, so it returns at most `limit` rows.
   *
   * Runs in two stages against the columns built in migration 0008:
   *
   * 1. **Full text.** `products_prefix_tsquery` turns the raw term into a
   *    prefix query so partial words match as the user types, and `ts_rank`
   *    scores hits against the weighted `search_vector`.
   * 2. **Trigram fallback.** Only when stage 1 returns fewer than `limit` rows
   *    does `word_similarity` look for near-misses (typos) in `search_text`.
   *    This is a real optimisation, not just a nicety: scoring every candidate
   *    with `word_similarity` costs roughly 25x what `ts_rank` does, so gating
   *    it keeps common queries fast and confines the cost to typo'd ones.
   *
   * Full-text scores get `+ 1.0`, which is above the 0..1 range
   * `word_similarity` can return. Fuzzy matches therefore only ever fill the
   * gap beneath genuine matches — they can't displace them.
   *
   * @param q - Raw search term, as typed. Sanitised in Postgres, so any input is safe.
   * @param limit - Maximum number of suggestions to return.
   * @returns Up to `limit` suggestions, most relevant first.
   */
  async search(q: string, limit: number): Promise<ProductSuggestion[]> {
    // Raw SQL because drizzle has no builder for tsquery/trigram operators.
    // On node-postgres `db.execute` yields a pg.QueryResult, hence `{ rows }`.
    const { rows } = await this.db.execute<ProductSuggestion>(sql`
      WITH tsq AS (
        SELECT products_prefix_tsquery(${q}) AS query
      ),
      fts AS (
        SELECT p.id, ts_rank(${TS_RANK_WEIGHTS}, p.search_vector, tsq.query) + 1.0 AS score
        FROM products p, tsq
        WHERE p.search_vector @@ tsq.query
        ORDER BY 2 DESC, p.id
        LIMIT ${limit}
      ),
      fuzzy AS (
        SELECT p.id, word_similarity(${q}, p.search_text) AS score
        FROM products p
        WHERE (SELECT count(*) FROM fts) < ${limit}
          AND ${q} <% p.search_text
          AND NOT EXISTS (SELECT 1 FROM fts f WHERE f.id = p.id)
        ORDER BY 2 DESC, p.id
        LIMIT ${limit}
      ),
      ranked AS (
        SELECT * FROM fts
        UNION ALL
        SELECT * FROM fuzzy
      )
      SELECT p.id, p.name, p.price::text AS price, p.category
      FROM ranked r
      JOIN products p ON p.id = r.id
      ORDER BY r.score DESC, p.id
      LIMIT ${limit}
    `);

    return rows.map(
      (row): ProductSuggestion => ({
        id: row.id,
        name: row.name,
        price: row.price,
        category: row.category,
      }),
    );
  }
}

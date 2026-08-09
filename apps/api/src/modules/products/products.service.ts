import { Inject, Injectable } from "@nestjs/common";
import { asc, sql } from "drizzle-orm";
import type { Product, ProductListResponse } from "@postgres-everything/shared";
import { DB, type Db } from "../../db/db.module";
import { products } from "../../db/schema";

@Injectable()
export class ProductsService {
  constructor(@Inject(DB) private readonly db: Db) {}

  async findPage(page: number, pageSize: number): Promise<ProductListResponse> {
    const offset = (page - 1) * pageSize;

    const [rows, totalRows] = await Promise.all([
      this.db.select().from(products).orderBy(asc(products.id)).limit(pageSize).offset(offset),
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
}

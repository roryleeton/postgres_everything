// Define your Drizzle tables here, then run `pnpm --filter api db:generate` to create a migration.
import { sql } from 'drizzle-orm';
import {
  customType,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

/**
 * Postgres `tsvector`, which drizzle has no built-in column type for. Declared
 * so drizzle-kit's snapshots know the column exists — otherwise the next
 * `db:generate` would emit a migration dropping it.
 */
const tsvector = customType<{ data: string; driverData: string }>({
  dataType() {
    return 'tsvector';
  },
});

/** A single order listing. References {@link products} */
export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  product_id: integer('product_id').references(() => products.id, { onDelete: 'set null' }),
  shipping_date: date('shipping_date'),
});

/**
 * A single product listing. References {@link product_categories} via
 * `category` (nullable, set null on category delete).
 *
 * `searchVector` and `searchText` are derived search columns maintained by the
 * `products_set_search_fields` trigger (migration 0008) — never write to them
 * directly. See {@link https://www.postgresql.org/docs/16/textsearch.html}.
 */
export const products = pgTable(
  'products',
  {
    id: serial('id').primaryKey(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
    category: integer('category').references(() => product_categories.id, { onDelete: 'set null' }),
    name: text('name'),
    description: text('description'),
    price: numeric('price', { precision: 10, scale: 2 }).notNull(),
    rating: numeric('rating', { precision: 1, scale: 2 }),
    attributes: jsonb('attributes'),
    /** Weighted full-text document: name (A), category (B), attributes (C), description (D). */
    searchVector: tsvector('search_vector'),
    /** Plain-text twin of `searchVector`, used for trigram fuzzy matching. */
    searchText: text('search_text'),
  },
  (table) => ({
    searchVectorIdx: index('products_search_vector_idx').using('gin', table.searchVector),
    searchTextTrgmIdx: index('products_search_text_trgm_idx').using(
      'gin',
      sql`${table.searchText} gin_trgm_ops`,
    ),
  }),
);

/** A product category. Referenced by {@link products}. */
export const product_categories = pgTable('product_categories', {
	id: serial('id').primaryKey(),
	name: text('name').notNull(),
});

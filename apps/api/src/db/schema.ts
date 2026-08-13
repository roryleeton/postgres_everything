// Define your Drizzle tables here, then run `pnpm --filter api db:generate` to create a migration.
import { date, integer, jsonb, numeric, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

/** A single order listing. References {@link products} */
export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  product_id: integer('product_id').references(() => products.id, { onDelete: 'set null' }),
  shipping_date: date('shipping_date'),
});

/**
 * A single product listing. References {@link product_categories} via
 * `category` (nullable, set null on category delete).
 */
export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  category: integer('category').references(() => product_categories.id, { onDelete: 'set null' }),
  name: text('name'),
  description: text('description'),
  price: numeric('price', { precision: 10, scale: 2 }).notNull(),
  rating: numeric('rating', { precision: 1, scale: 2 }),
  attributes: jsonb('attributes'),
});

/** A product category. Referenced by {@link products}. */
export const product_categories = pgTable('product_categories', {
	id: serial('id').primaryKey(),
	name: text('name').notNull(),
});

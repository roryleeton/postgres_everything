import { z } from "zod";

/**
 * A product's free-form `attributes` blob. `features` and `colours` are
 * always present; any other category-specific keys (e.g. `storage`,
 * `screenSize`) pass through unvalidated.
 */
export const ProductAttributesSchema = z
  .object({
    features: z.array(z.string()),
    colours: z.array(z.string()),
  })
  .passthrough();

/** Inferred type of {@link ProductAttributesSchema}. */
export type ProductAttributes = z.infer<typeof ProductAttributesSchema>;

/** A single product, as returned by the API. */
export const ProductSchema = z.object({
  id: z.number().int(),
  name: z.string().nullable(),
  description: z.string().nullable(),
  price: z.string(),
  category: z.number().int().nullable(),
  attributes: ProductAttributesSchema.nullable(),
});

/** Inferred type of {@link ProductSchema}. */
export type Product = z.infer<typeof ProductSchema>;

/** Shape of the API's `/products` list endpoint response: a page of products plus pagination metadata. */
export const ProductListResponseSchema = z.object({
  data: z.array(ProductSchema),
  page: z.number().int(),
  pageSize: z.number().int(),
  total: z.number().int(),
  totalPages: z.number().int(),
});

/** Inferred type of {@link ProductListResponseSchema}. */
export type ProductListResponse = z.infer<typeof ProductListResponseSchema>;

/**
 * Query params accepted by the `/products` list endpoint. Values are
 * coerced from strings (as received in a query string) with defaults
 * applied when omitted or invalid.
 */
export const ProductListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
});

/** Inferred type of {@link ProductListQuerySchema}. */
export type ProductListQuery = z.infer<typeof ProductListQuerySchema>;

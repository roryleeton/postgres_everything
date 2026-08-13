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
 *
 * Each field uses `.catch()` rather than `.default()` so a bad value only
 * costs that field. With `.default()`, one out-of-range param failed the whole
 * object, so `?page=5&pageSize=999` silently served page 1 rather than page 5.
 */
export const ProductListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).catch(1),
  pageSize: z.coerce.number().int().min(1).max(50).catch(12),
});

/** Inferred type of {@link ProductListQuerySchema}. */
export type ProductListQuery = z.infer<typeof ProductListQuerySchema>;

/**
 * A single search suggestion. Deliberately leaner than {@link ProductSchema} —
 * the search dropdown only renders a name and a price, so the (large)
 * `description` and `attributes` fields are not sent.
 */
export const ProductSuggestionSchema = z.object({
  id: z.number().int(),
  name: z.string().nullable(),
  price: z.string(),
  category: z.number().int().nullable(),
});

/** Inferred type of {@link ProductSuggestionSchema}. */
export type ProductSuggestion = z.infer<typeof ProductSuggestionSchema>;

/** Shape of the API's `/products/search` response: ranked suggestions plus the query they matched. */
export const ProductSearchResponseSchema = z.object({
  data: z.array(ProductSuggestionSchema),
  q: z.string(),
});

/** Inferred type of {@link ProductSearchResponseSchema}. */
export type ProductSearchResponse = z.infer<typeof ProductSearchResponseSchema>;

/**
 * Query params accepted by the `/products/search` endpoint. Unlike
 * {@link ProductListQuerySchema} there is no sensible default for `q`, so a
 * missing or blank term fails validation and the endpoint returns no results.
 *
 * `limit` uses `.catch()` rather than `.default()` so an out-of-range value is
 * clamped back to 8 instead of failing the whole object and discarding an
 * otherwise valid `q`.
 */
export const ProductSearchQuerySchema = z.object({
  q: z.string().trim().min(1).max(100),
  limit: z.coerce.number().int().min(1).max(20).catch(8),
});

/** Inferred type of {@link ProductSearchQuerySchema}. */
export type ProductSearchQuery = z.infer<typeof ProductSearchQuerySchema>;

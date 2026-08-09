import { z } from "zod";

export const ProductAttributesSchema = z
  .object({
    features: z.array(z.string()),
    colours: z.array(z.string()),
  })
  .passthrough();
export type ProductAttributes = z.infer<typeof ProductAttributesSchema>;

export const ProductSchema = z.object({
  id: z.number().int(),
  name: z.string().nullable(),
  description: z.string().nullable(),
  price: z.string(),
  category: z.number().int().nullable(),
  attributes: ProductAttributesSchema.nullable(),
});
export type Product = z.infer<typeof ProductSchema>;

export const ProductListResponseSchema = z.object({
  data: z.array(ProductSchema),
  page: z.number().int(),
  pageSize: z.number().int(),
  total: z.number().int(),
  totalPages: z.number().int(),
});
export type ProductListResponse = z.infer<typeof ProductListResponseSchema>;

export const ProductListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
});
export type ProductListQuery = z.infer<typeof ProductListQuerySchema>;

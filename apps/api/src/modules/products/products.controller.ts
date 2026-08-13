import { Controller, Get, Query } from "@nestjs/common";
import {
  ProductListQuerySchema,
  ProductSearchQuerySchema,
  type ProductListResponse,
  type ProductSearchResponse,
} from "@postgres-everything/shared";
import { ProductsService } from "./products.service";

/** Exposes a paginated `/products` listing endpoint and a `/products/search` endpoint. */
@Controller("products")
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  /**
   * Lists products, paginated. Each param falls back to its own default
   * (`page=1`, `pageSize=12`) when missing or invalid, independently of the
   * other — a bad `pageSize` no longer discards a valid `page`.
   *
   * Every field of `ProductListQuerySchema` uses `.catch()`, so parsing an
   * object cannot throw and no failure branch is needed here.
   *
   * @param query - Raw query params, expected to contain `page`/`pageSize`.
   * @returns A page of products from {@link ProductsService.findPage}.
   */
  @Get()
  async list(@Query() query: Record<string, unknown>): Promise<ProductListResponse> {
    const { page, pageSize } = ProductListQuerySchema.parse(query);
    return this.productsService.findPage(page, pageSize);
  }

  /**
   * Searches products by relevance for the autocomplete dropdown. Unlike
   * {@link ProductsController.list} an unparseable query returns no results
   * rather than falling back to defaults — there is no default search.
   *
   * Declared before any future `/products/:id` route, which would otherwise
   * match `/products/search` first and swallow it.
   *
   * @param query - Raw query params, expected to contain `q` and optionally `limit`.
   * @returns Ranked suggestions, or an empty list if `q` is missing or blank.
   */
  @Get("search")
  async search(@Query() query: Record<string, unknown>): Promise<ProductSearchResponse> {
    const parsed = ProductSearchQuerySchema.safeParse(query);
    if (!parsed.success) return { data: [], q: "" };

    const { q, limit } = parsed.data;
    return { data: await this.productsService.search(q, limit), q };
  }
}

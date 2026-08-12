import { Controller, Get, Query } from "@nestjs/common";
import { ProductListQuerySchema, type ProductListResponse } from "@postgres-everything/shared";
import { ProductsService } from "./products.service";

/** Exposes a paginated `/products` listing endpoint. */
@Controller("products")
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  /**
   * Lists products, paginated. Falls back to `page=1, pageSize=12` if the
   * query string doesn't validate against `ProductListQuerySchema`.
   *
   * @param query - Raw query params, expected to contain `page`/`pageSize`.
   * @returns A page of products from {@link ProductsService.findPage}.
   */
  @Get()
  async list(@Query() query: Record<string, unknown>): Promise<ProductListResponse> {
    const parsed = ProductListQuerySchema.safeParse(query);
    const { page, pageSize } = parsed.success ? parsed.data : { page: 1, pageSize: 12 };
    return this.productsService.findPage(page, pageSize);
  }
}

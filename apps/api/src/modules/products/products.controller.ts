import { Controller, Get, Query } from "@nestjs/common";
import { ProductListQuerySchema, type ProductListResponse } from "@postgres-everything/shared";
import { ProductsService } from "./products.service";

@Controller("products")
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  async list(@Query() query: Record<string, unknown>): Promise<ProductListResponse> {
    const parsed = ProductListQuerySchema.safeParse(query);
    const { page, pageSize } = parsed.success ? parsed.data : { page: 1, pageSize: 12 };
    return this.productsService.findPage(page, pageSize);
  }
}

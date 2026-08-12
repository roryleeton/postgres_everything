import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DbModule } from "./db/db.module";
import { HealthModule } from "./modules/health/health.module";
import { ProductsModule } from "./modules/products/products.module";

/**
 * Root Nest module for the API. Wires up global configuration, the
 * database provider, and every feature module (health, products).
 */
@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), DbModule, HealthModule, ProductsModule],
})
export class AppModule {}

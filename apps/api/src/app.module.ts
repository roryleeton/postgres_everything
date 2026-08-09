import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DbModule } from "./db/db.module";
import { HealthModule } from "./modules/health/health.module";
import { ProductsModule } from "./modules/products/products.module";

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), DbModule, HealthModule, ProductsModule],
})
export class AppModule {}

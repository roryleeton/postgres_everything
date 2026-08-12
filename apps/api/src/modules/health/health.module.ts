import { Module } from "@nestjs/common";
import { HealthController } from "./health.controller";

/** Feature module exposing {@link HealthController}. */
@Module({
  controllers: [HealthController],
})
export class HealthModule {}

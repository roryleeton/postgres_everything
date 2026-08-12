import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

/**
 * Boots the Nest application: creates the app from {@link AppModule},
 * enables CORS for the web frontend's origin, and starts listening for
 * HTTP requests.
 *
 * @returns Resolves once the HTTP server is listening.
 */
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: process.env.WEB_ORIGIN ?? "http://localhost:3000" });
  await app.listen(process.env.PORT ?? 3001);
}

bootstrap();

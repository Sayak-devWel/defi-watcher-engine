import "reflect-metadata";
import { Logger, ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app/app.module";
import { EnvService } from "./services/env/env.service";
import { createSwagger } from "./services/swagger";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks(); 
  app.setGlobalPrefix("api", { exclude: ["/"] });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  createSwagger(app);
  await app.listen(app.get(EnvService).port);
}

bootstrap().catch((err) => {
  new Logger("Bootstrap").error("Fatal watcher error", err instanceof Error ? err.stack : err);
  process.exit(1);
});

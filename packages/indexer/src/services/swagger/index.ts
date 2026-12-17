import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

const options = new DocumentBuilder()
  .setTitle('DeFi Watcher Indexer API')
  .setDescription('Vault events indexed from Base Sepolia, plus service health endpoints.')
  .setVersion('1.0.0')
  .build();

export const createSwagger = (app: INestApplication) => {
  const document = SwaggerModule.createDocument(app, options);

  SwaggerModule.setup('/api/docs', app, document);
};

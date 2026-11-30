import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as dotenv from 'dotenv';
import { configureApp } from './app.setup';

async function bootstrap() {
  dotenv.config();
  const app = await NestFactory.create(AppModule);

  configureApp(app);
  setupSwagger(app);

  await app.listen(process.env.PORT || 3000);
}

function setupSwagger(app: any) {
  const config = new DocumentBuilder()
    .setTitle('Country API')
    .setDescription('API для управления странами и валютами')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);
}

bootstrap();

import { INestApplication, ValidationPipe } from '@nestjs/common';

/** Общие настройки приложения: используются и при запуске, и в e2e-тестах. */
export function configureApp(app: INestApplication): void {
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
}

import { INestApplication } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { Connection } from 'mongoose';
import { configureApp } from '../app.setup';

// Требуется запущенная MongoDB: MONGO_URI должен указывать на одноразовую базу,
// после тестов она удаляется целиком.
describe('Countries API (e2e, реальная MongoDB)', () => {
  let app: INestApplication;
  let base: string;

  beforeAll(async () => {
    if (!process.env.MONGO_URI?.includes('e2e')) {
      throw new Error('MONGO_URI должен указывать на тестовую базу с "e2e" в имени');
    }
    const { AppModule } = await import('../app.module');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.listen(0, '127.0.0.1');
    base = `${await app.getUrl()}/countries`;
  });

  afterAll(async () => {
    if (!app) return;
    await app.get<Connection>(getConnectionToken()).dropDatabase();
    await app.close();
  });

  const call = async (method: string, url: string, payload?: unknown) => {
    const response = await fetch(url, {
      method,
      headers: { 'content-type': 'application/json' },
      body: payload === undefined ? undefined : JSON.stringify(payload),
    });
    return { code: response.status, json: (await response.json()) as any };
  };

  it('создаёт страну, показывает её и меняет статусы', async () => {
    const created = await call('POST', base, {
      name: 'France',
      isoCode: 'FR',
      currencies: [{ code: 'EUR', name: 'Euro' }],
    });
    expect(created.code).toBe(201);
    expect(created.json.data.isActive).toBe(true);
    expect(created.json.data.currencies[0].isActive).toBe(true);
    const id = created.json.data._id;

    const list = await call('GET', base);
    expect(list.json.data).toHaveLength(1);

    const country = await call('PATCH', `${base}/${id}/status`, { isActive: false });
    expect(country.code).toBe(200);
    expect(country.json.data.isActive).toBe(false);

    const currency = await call('PATCH', `${base}/${id}/currency/EUR/status`, {
      isActive: false,
    });
    expect(currency.json.data.currencies[0].isActive).toBe(false);

    const after = await call('GET', base);
    expect(after.json.data[0].currencies[0].isActive).toBe(false);

    const unknown = await call('PATCH', `${base}/${id}/currency/XXX/status`, {
      isActive: true,
    });
    expect(unknown.code).toBe(404);
  });

  it('отвечает 400 на неверные данные и 404 на отсутствующую страну', async () => {
    const missing = `${base}/507f1f77bcf86cd799439011/status`;
    expect((await call('POST', base, { name: 'X' })).code).toBe(400);
    expect((await call('PATCH', `${base}/abc/status`, { isActive: true })).code).toBe(400);
    expect((await call('PATCH', missing, { isActive: true })).code).toBe(404);
    expect((await call('PATCH', missing, {})).code).toBe(400);
  });
});

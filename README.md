# Geo Currency API

REST API для справочника стран и их валют (коды ISO 4217): создание страны с валютами, получение списка, включение и отключение страны или отдельной валюты.

Небольшой учебно-демонстрационный backend, написан в мае 2025 года (по датам коммитов). Автор — Олег Белый ([Oleg4311](https://github.com/Oleg4311)), full-stack разработчик. Доработки ноября 2026 года (валидация, e2e-тесты, CI, Docker) сделаны с помощью Claude Code; состояние до них отмечено тегом `original`.

## Стек

Node.js 20, TypeScript, NestJS 10, MongoDB 6 (Mongoose 7), Swagger, Jest, Docker Compose.

## Запуск

### Docker

```bash
docker compose up --build
```

API: <http://localhost:3000>, Swagger UI: <http://localhost:3000/api>. Порт хоста меняется переменной `APP_PORT`. MongoDB наружу не публикуется, `.env` для этого способа не нужен.

### Локально

Нужна запущенная MongoDB.

```bash
cp .env.example .env
npm ci
npm run start:dev
```

| Переменная  | Назначение                 |
|-------------|----------------------------|
| `MONGO_URI` | строка подключения MongoDB |
| `PORT`      | порт API (по умолчанию 3000) |

## API

| Метод | Путь | Описание |
|-------|------|----------|
| POST  | `/countries` | создать страну с валютами |
| GET   | `/countries` | список стран и валют |
| PATCH | `/countries/{id}/status` | изменить активность страны |
| PATCH | `/countries/{countryId}/currency/{code}/status` | изменить активность валюты |

Пример тела `POST /countries`:

```json
{
  "name": "France",
  "isoCode": "FR",
  "currencies": [{ "code": "EUR", "name": "Euro" }]
}
```

Поле `isActive` необязательно (по умолчанию `true`). Неверное тело запроса или идентификатор дают `400`, отсутствующая страна или валюта — `404`.

Описание OpenAPI: [swagger/swagger.json](swagger/swagger.json) ([открыть в Swagger Editor](https://editor.swagger.io/?url=https://raw.githubusercontent.com/Oleg4311/geo_currency_api/main/swagger/swagger.json)). Коллекция Postman: [postman/](postman/geo_currency_api.postman_collection.json).

## Тесты

```bash
npm test                # модульные, без внешних сервисов
MONGO_URI=mongodb://127.0.0.1:27017/geo_currency_e2e npm run test:e2e
```

E2E-тест удаляет базу после прогона, поэтому требует в `MONGO_URI` имя с `e2e`. Всё вместе в контейнерах:

```bash
docker compose -f docker-compose.test.yml up --build --abort-on-container-exit --exit-code-from backend-test
```

CI (GitHub Actions) выполняет сборку, модульные и e2e-тесты с MongoDB 6.

## Ограничения

- Нет авторизации и ограничения частоты запросов: не выставляйте сервис в интернет в таком виде.
- Коды стран и валют не сверяются со справочниками ISO, уникальность `isoCode` не проверяется.
- Нет удаления и редактирования записей, пагинации.
- MongoDB в `docker-compose.yml` работает без пароля (доступна только внутри сети compose).
- Версии зависимостей относятся к 2025 году, `npm audit` сообщает об уязвимостях; мажорные обновления не проводились.

## English

A small REST API for countries and their ISO 4217 currencies (NestJS + MongoDB), written in May 2025 as a demo backend. Run it with `docker compose up --build` and open `http://localhost:3000/api`. Tests: `npm test` (unit) and `npm run test:e2e` (needs MongoDB). No authentication, no ISO code verification, not production ready; `npm audit` reports issues in the 2025-era dependencies. Post-2025 polish was done with Claude Code; the original state is tagged `original`.

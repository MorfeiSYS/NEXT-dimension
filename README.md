![dimension](https://t2bot.io/_matrix/media/r0/download/t2l.io/b3101d429588673087f457a4bdd52f45)

[![CI](https://github.com/MorfeiSYS/NEXT-dimension/actions/workflows/ci.yml/badge.svg)](https://github.com/MorfeiSYS/NEXT-dimension/actions/workflows/ci.yml)

## Описание

**NEXT-dimension** — поддерживаемый форк [matrix-dimension](https://github.com/turt2live/matrix-dimension) от [MorfeiSYS](https://github.com/MorfeiSYS/NEXT-dimension): менеджер интеграций для клиентов Matrix, таких как Element.

### Статус

Форк активно поддерживается под современный Node.js, Synapse **1.90+** и текущий Element Web. [Исходный проект Dimension](https://github.com/turt2live/matrix-dimension) в архиве; см. раздел **Статус upstream** ниже.

| Компонент | Поддерживается / проверено |
|-----------|----------------------------|
| Node.js | **>= 24** (Docker: Node 24 Alpine) |
| Synapse | **>= 1.90** (ручной чеклист: Synapse `1.90.x` min и `latest`) |
| Element | Web / Desktop (интерфейс менеджера интеграций) |
| Angular (админка) | 22.x |

### Установка и запуск

Продакшен (nginx, Docker, конфигурация): [docs/ru/installing.md](./docs/ru/installing.md).

Быстрый старт для разработки: [docs/ru/local.md](./docs/ru/local.md).

Нефедеративные домашние серверы: [docs/ru/unfederated.md](./docs/ru/unfederated.md) (сначала OpenID userinfo по client-server, затем федерация).

### «Could not contact integrations server»

1. **Федерация** — если сервер не нефедеративный, проверьте федерацию и HTTPS. Нефедеративные схемы: [docs/ru/unfederated.md](./docs/ru/unfederated.md).
2. **SRV / `.well-known`** — Dimension ходит на домашний сервер по HTTPS; проверьте делегирование и URL федерации.
3. **Конфигурация** — имя `homeserver`, токен доступа appservice, `clientServerUrl` и необязательный `federationUrl` в `config/production.yaml`.
4. **Дымовой тест** — в Element, в личной комнате: `/addwidget https://<your-dimension>/widgets/manager-test`.

### Нужен ли менеджер интеграций?

Менеджер проводит пользователя через виджеты, мосты, стикеры и ботов. Свой экземпляр имеет смысл, если вы всё хостите сами, нужны свои интеграции или закрытая сеть.

### Как это устроено

Менеджер стоит между клиентами и интеграциями (мосты, боты, виджеты). Схема из исторических документов upstream не менялась: архитектура та же, что у matrix-dimension.

### Разработка

См. [docs/ru/development.md](./docs/ru/development.md). Сборка: `npm ci && npm run build` (фронтенд и бэкенд).

Заметки по регрессии Synapse: [docs/ru/synapse_checklist.md](./docs/ru/synapse_checklist.md) и `docker-compose.synapse-test.yml`.

### Статус upstream

matrix-dimension **в архиве** у upstream. NEXT-dimension несёт обновления безопасности и платформы; поведение должно оставаться совместимым с потоком менеджера интеграций Element, если иное не указано в [журнале изменений](./CHANGELOG.md#журнал-изменений).

### Лицензия

GPL-3.0 — см. [LICENSE](./LICENSE).

## Description

**NEXT-dimension** — maintained fork of [matrix-dimension](https://github.com/turt2live/matrix-dimension) by [MorfeiSYS](https://github.com/MorfeiSYS/NEXT-dimension): an integration manager for Matrix clients such as Element.

### Status

This fork is actively maintained for modern Node.js, Synapse **1.90+**, and current Element Web. The [upstream Dimension project](https://github.com/turt2live/matrix-dimension) is archived; see **Upstream status** below.

| Component | Supported / tested |
|-----------|-------------------|
| Node.js | **>= 24** (Docker: Node 24 Alpine) |
| Synapse | **>= 1.90** (manual checklist: Synapse `1.90.x` min and `latest`) |
| Element | Web / Desktop (integration manager UI) |
| Angular (admin UI) | 22.x |

### Installing / running your own

See [docs/en/installing.md](./docs/en/installing.md) for production setup (nginx, Docker, configuration).

Quick development: [docs/en/local.md](./docs/en/local.md).

Non-federated homeservers: [docs/en/unfederated.md](./docs/en/unfederated.md) (includes client-server OpenID userinfo before federation).

### "Could not contact integrations server"

1. **Federation** — If you are not unfederated, ensure federation and HTTPS are correct. Unfederated setups: [docs/en/unfederated.md](./docs/en/unfederated.md).
2. **SRV / `.well-known`** — Dimension talks to the homeserver over HTTPS; verify delegation and federation URL.
3. **Configuration** — `homeserver` name, appservice access token, `clientServerUrl`, and optional `federationUrl` in `config/production.yaml`.
4. **Smoke test** — In Element, `/addwidget https://<your-dimension>/widgets/manager-test` in a private room.

### Do I need an integration manager?

Integration managers guide users through widgets, bridges, stickers, and bots. You may still run your own when you self-host everything, need custom integrations, or operate a closed network.

### How it works

The manager sits between clients and your integrations (bridges, bots, widgets). See upstream diagram in historical docs; architecture is unchanged from matrix-dimension.

### Development

See [docs/en/development.md](./docs/en/development.md). Builds: `npm ci && npm run build` (frontend and backend).

Synapse regression notes: [docs/en/synapse_checklist.md](./docs/en/synapse_checklist.md) and `docker-compose.synapse-test.yml`.

### Upstream status

matrix-dimension is **archived** upstream. NEXT-dimension carries security and platform updates; behavior is intended to stay compatible with Element’s integration manager flow unless noted in the [changelog](./CHANGELOG.md#changelog).

### License

GPL-3.0 — see [LICENSE](./LICENSE).

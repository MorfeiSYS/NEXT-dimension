# Дымовой чеклист совместимости Synapse

Проверяйте на **Synapse >= 1.90**. Один прогон на `v1.90.0` (сервис compose по умолчанию) и один с профилем `latest`.

## Подготовка

1. Сгенерируйте конфиг Synapse в `test/synapse` (только первый запуск; см. [документацию Synapse docker](https://github.com/matrix-org/synapse/tree/develop/docker)).
2. `npm run build` && `NODE_ENV=production npm run start:apponly`, в `config/development.yaml` направьте `clientServerUrl` / `federationUrl` на Synapse.
3. Направьте Element на тот же домашний сервер и укажите URL менеджера интеграций на Dimension.

## Проверки

- [ ] `/_matrix/integrations/v1/register` завершается (шестерёнка интеграций / первое открытие).
- [ ] Виджет manager-test через `/addwidget` загружается, проверка домашнего сервера проходит.
- [ ] Админка открывается (значок шестерёнки) для настроенного MXID администратора.
- [ ] Загружается превью стикера или медиа (если наборы стикеров включены).
- [ ] URL provisioning самохостингового моста webhooks сохраняется без ошибки (необязательно).

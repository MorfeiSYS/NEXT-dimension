# Разработка Dimension

Dimension состоит из двух слоёв: фронтенда (web) и бэкенда. Фронтенд общается с клиентом (Element) напрямую и отдаёт сложную работу бэкенду.

**Помощь по разработке Dimension:**
[![#dimension:t2bot.io](https://img.shields.io/badge/matrix-%23dimension:t2bot.io-brightgreen.svg)](https://matrix.to/#/#dimension:t2bot.io)

## Запуск

Требования для разработки те же, что и для production.

```
# Edit the configuration to your specifications.
# Be sure to add yourself as an admin!
cp config/default.yaml config/development.yaml
nano config/development.yaml

# Install dependencies
npm install

# Run the webserver (it watches for changes)
npm run start:web

# Run the backend (does not support watching for changes)
npm run build:app && node build/app/index.js
```

## Архитектура бэкенда

Интеграции делятся на четыре категории:
* Простые боты — их приглашают в комнату и оставляют (Imgur, Giphy и т.п.)
* Сложные боты — нужна настройка на комнату (RSS, Github и т.п.)
* Мосты — application service, который связывает комнату с внешней сетью (IRC, Webhooks и т.п.)
* Виджеты — дополнительные возможности через iframe для комнат и пользователей

Бэкенд дальше разводит эти категории по нужным обработчикам. Например, админка отдельно выделяет go-neb: его конфигурация заметно сложнее.

У бэкенда три основных слоя:
* Веб-сервер (сюда приходят все запросы)
* Хранилища данных (сюда запросы обычно попадают дальше)
* Прокси (переключение между конфигурацией upstream и самохостингом)

Многие маршруты API общие, но части интеграций нужна структура, которую эти маршруты не дают. Например, мосту IRC нужен отдельный API для настройки, а боты укладываются в общие ограничения.

## Архитектура фронтенда

Фронтенд делится на две крупные части: интерфейс Element и админку. Компоненты лежат в своих категориях и маршрутах. Например, страница правки виджета Jitsi находится в каталоге Widgets.

В остальном это обычное приложение Angular 5: компоненты, сервисы и т.д. Сервисы лучше держать небольшими и общими (почти всегда в паре с классами Service на бэкенде). Компоненты — вопрос меры: выносить отдельный компонент на каждый `ngFor` не стоит, их станет слишком много.

## Материалы

Добавление моста в Dimension: https://github.com/turt2live/matrix-dimension/pull/217

# Журнал изменений

Все заметные изменения NEXT-dimension описаны в этом файле.

Формат основан на [Keep a Changelog](https://keepachangelog.com/ru/1.1.0/).

## [Unreleased]

### Изменено

- Документация на русском лежит в [docs/ru](./docs/ru/README.md). Ссылки из русского текста ведут на русские документы.

## [1.0.4] - 2026-12-06

### Исправлено

- Устранены все `no-shadow` (рефакторинг `getFederationConnInfo` через `cacheFedInfo`; заодно исправлена метка лога финального fallback), правило снова `error`.
- Селекторы: ESLint принимает префиксы `app` и `my` (используемый в проекте), правила снова `error`.
- i18n: `@biesbjerg/ngx-translate-extract` (последний релиз 2021, падал на Node 26/TS 6) заменён форком `@vendure/ngx-translate-extract` 10 с теми же флагами CLI; в скрипты добавлен `--sort` (детерминированный порядок ключей, `en.json`/`template.json` переупорядочены, набор из 510 ключей не изменился).
- `overrides`: `glob` ^14.0.7 для `@vendure/ngx-translate-extract` и `sequelize-typescript` (его `glob` используется только для `modelPaths`, которого в проекте нет), `tar` ^8.1.3 (`sqlite3`/`node-gyp`; проверены `npm rebuild sqlite3` и загрузка драйвера). Итого: `npm audit` — 0 уязвимостей.
- REST-слой: `typescript-rest` (без поддержки, тянул уязвимые `multer`, `passport`, `yamljs` и др.) заменён собственным модулем `src/api/rest` на Express с тем же API декораторов (`@Path`, `@GET/@POST/@PUT/@DELETE`, `@PathParam/@QueryParam/@FormParam/@HeaderParam`, `@Context`, `@Security`, `Return`). Сервисы изменились только импортом. Все 129 эндпоинтов сохранены. Отличие: после ответа не вызывается `next()`. В `devDependencies` добавлен `@types/express`. Уязвимостей: 9 -> 4.
- Сборка фронтенда: `@angular-devkit/build-angular` (webpack) заменён на `@angular/build:application` (esbuild); результат по-прежнему в `build/web`. Удалены пустой karma-таргет (`karma.conf.js`, `tsconfig.spec.json`, `web/test.ts`; spec-файлов нет). `embed-video` и `random-string` импортируются как default.
- `start:apponly`: `ts-node-dev` заменён на `node --watch` + `ts-node` (`tsx` не подходит: esbuild не поддерживает `emitDecoratorMetadata`, нужный `sequelize-typescript`). Уязвимостей: 14 -> 9.
- CKEditor: `@ckeditor/ckeditor5-build-classic` (снят с поддержки, уязвим) заменён на `ckeditor5` 49 + `@ckeditor/ckeditor5-angular` 13 (лицензия GPL, плагины в `new-edit.component.ts`, CSS в `angular.json`). Редактор политик без загрузки изображений.
- `overrides`: `multer` ^2.5.0, `uuid` ^11.1.1, `node-fetch` ^2.7.0. Итого уязвимостей: 54 -> 14.
- `sqlite3` 5 -> 6 (закрыт critical в `tar`): 60 -> 54 уязвимости, critical не осталось.
- `npm audit fix` (без breaking changes): 77 -> 60 уязвимостей. `ci.yml`: убрана лишняя `npm_config_build_from_source`.
- CI: `npm run lint` падал, т.к. ESLint 9 не находил `eslint.config.js`. Конфигурация перенесена на flat config (`eslint.config.js`), `.eslintrc.json` и `.eslintignore` удалены.
- `src/matrix/helpers.ts`: строгое сравнение `isIP(...) !== 0`.

### Изменено

- Добавлены devDependencies `angular-eslint` и `typescript-eslint`.
- Правила `prefer-standalone`, `prefer-inject`, `prefer-on-push-component-change-detection` отключены; `no-shadow`, селекторы и `contextual-lifecycle` понижены до warning (унаследованные нарушения).

## [1.0.3] - 2026-12-06

### Изменено

- **Node.js >= 24** (Docker: `node:24-alpine`); матрица CI **24.x**.
- **Angular 22.3.x** (с 19), **TypeScript 6.x**, шаблоны control-flow (`@if` / `@for`).
- **@ngx-translate/core 18** с `provideTranslateService` + `provideTranslateHttpLoader` (без `TranslateModule`).
- **ngx-toastr 20**, **@ng-bootstrap/ng-bootstrap 21**, **@fortawesome/angular-fontawesome 5**, **@angular-eslint 22**.
- Обновлены зависимости бэкенда и рантайма (`sharp`, `express`, `matrix-bot-sdk`, `sequelize`, `pg`, `telegraf` и др.).

### Безопасность

- Устаревшие `request` / `request-promise` (подтягивались `matrix-bot-sdk`) заменены локальной прослойкой на `fetch` (`vendor/request-fetch`).
- Docker и CI ставят нативные модули только из prebuild (`sqlite3` linuxmusl, встроенный `sharp`). Компилятор и системный libvips не ставятся. Оставшееся предупреждение `tar` относится к распаковке этих prebuild при установке, а не к API в рантайме.
- Удалены неиспользуемые devDependencies эпохи webpack (`angular2-template-loader`, `webpack-dev-server` 4, `postcss-cssnext`, лоадеры) и `@angularclass/hmr-loader`.

### Удалено

- **angular2-toaster** — заменён локальным `ToasterService` и `ngx-toastr`.

## [1.0.2] - 2026-12-05

### Изменено

- Angular **19**, RxJS **7**, ng-bootstrap 18, ngx-translate 16.
- Тосты: `ngx-toastr` со слоем совместимости для старых вызовов `ToasterService`.
- CKEditor: `@ckeditor/ckeditor5-angular` 7.x (совместим с Ivy) для редактора условий.
- Сборка фронтенда: общий `SharedModule`, `AppRoutingModule`, сборка SCSS/CSS, совместимая с Node 22.

### Исправлено

- Область NgModule (некорректный устаревший импорт `ToasterModule` / удалённый `BreadcrumbModule`).
- Шаблон моста Telegram (имя пользователя с `@`) для разбора control-flow в Angular.
- Дублирующий импорт глобальных стилей из `AppComponent` в production-сборке.

## [1.0.1] - 2026-12-04

### Добавлено

- CI на GitHub Actions: сборка, линт и проверка безопасности.
- Модуль `HttpClient` на Node `fetch` вместо устаревшего `request`.
- Пути Matrix Client/Media API v3 с запасным вариантом r0 для Synapse 1.90+.
- Двойной путь OpenID userinfo (сначала client-server, затем федерация).
- `docker-compose.synapse-test.yml` и [docs/ru/synapse_checklist.md](./docs/ru/synapse_checklist.md).

### Изменено

- Требование Node.js: **>= 20** LTS; образ Docker на Node 22 Alpine.
- Зависимости бэкенда: `matrix-bot-sdk` 0.7.x, стабильные `sequelize` и `umzug`, исправления безопасности.
- Документация для MorfeiSYS/NEXT-dimension и Synapse **>= 1.90**.

### Удалено

- Зависимости `request` и `request-promise`.

# Changelog

All notable changes to NEXT-dimension are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Changed

- English documentation lives in [docs/en](./docs/en/README.md). Links in the English text go to the English documents.

## [1.0.4] - 2026-12-06

### Fixed

- Fixed all `no-shadow` violations (`getFederationConnInfo` refactored via `cacheFedInfo`; also fixed the final fallback log label); rule is `error` again.
- Selectors: ESLint accepts `app` and `my` (project convention) prefixes; rules are `error` again.
- i18n: `@biesbjerg/ngx-translate-extract` (last release 2021, crashed on Node 26/TS 6) replaced with the `@vendure/ngx-translate-extract` 10 fork (same CLI flags); `--sort` added to the scripts (deterministic key order; `en.json`/`template.json` reordered, the 510-key set is unchanged).
- `overrides`: `glob` ^14.0.7 for `@vendure/ngx-translate-extract` and `sequelize-typescript` (its `glob` is only used for `modelPaths`, which the project does not use), `tar` ^8.1.3 (`sqlite3`/`node-gyp`; verified with `npm rebuild sqlite3` and driver load). Result: `npm audit` reports 0 vulnerabilities.
- REST layer: `typescript-rest` (unmaintained, pulled vulnerable `multer`, `passport`, `yamljs`, etc.) replaced with an in-house `src/api/rest` module on Express with the same decorator API (`@Path`, `@GET/@POST/@PUT/@DELETE`, `@PathParam/@QueryParam/@FormParam/@HeaderParam`, `@Context`, `@Security`, `Return`). Services only changed their import. All 129 endpoints preserved. Difference: `next()` is no longer called after a response is sent. Added `@types/express` to `devDependencies`. Vulnerabilities: 9 -> 4.
- Frontend build: `@angular-devkit/build-angular` (webpack) replaced with `@angular/build:application` (esbuild); output still in `build/web`. Removed the empty karma target (`karma.conf.js`, `tsconfig.spec.json`, `web/test.ts`; there are no spec files). `embed-video` and `random-string` are imported as default.
- `start:apponly`: `ts-node-dev` replaced with `node --watch` + `ts-node` (`tsx` does not fit: esbuild does not support `emitDecoratorMetadata`, which `sequelize-typescript` needs). Vulnerabilities: 14 -> 9.
- CKEditor: `@ckeditor/ckeditor5-build-classic` (discontinued, vulnerable) replaced with `ckeditor5` 49 + `@ckeditor/ckeditor5-angular` 13 (GPL license, plugins in `new-edit.component.ts`, CSS in `angular.json`). Policy editor has no image upload.
- `overrides`: `multer` ^2.5.0, `uuid` ^11.1.1, `node-fetch` ^2.7.0. Total vulnerabilities: 54 -> 14.
- `sqlite3` 5 -> 6 (fixes the critical `tar` issue): 60 -> 54 vulnerabilities, no critical left.
- `npm audit fix` (non-breaking): 77 -> 60 vulnerabilities. `ci.yml`: removed redundant `npm_config_build_from_source`.
- CI: `npm run lint` failed because ESLint 9 could not find `eslint.config.js`. Config migrated to flat config (`eslint.config.js`); `.eslintrc.json` and `.eslintignore` removed.
- `src/matrix/helpers.ts`: strict comparison `isIP(...) !== 0`.

### Changed

- Added devDependencies `angular-eslint` and `typescript-eslint`.
- Disabled `prefer-standalone`, `prefer-inject`, `prefer-on-push-component-change-detection`; `no-shadow`, selector and `contextual-lifecycle` rules downgraded to warnings (legacy violations).

## [1.0.3] - 2026-12-06

### Changed

- **Node.js >= 24** (Docker: `node:24-alpine`); CI matrix **24.x**.
- **Angular 22.3.x** (from 19), **TypeScript 6.x**, control-flow templates (`@if` / `@for`).
- **@ngx-translate/core 18** with `provideTranslateService` + `provideTranslateHttpLoader` (no `TranslateModule`).
- **ngx-toastr 20**, **@ng-bootstrap/ng-bootstrap 21**, **@fortawesome/angular-fontawesome 5**, **@angular-eslint 22**.
- Backend/runtime deps refreshed (`sharp`, `express`, `matrix-bot-sdk`, `sequelize`, `pg`, `telegraf`, etc.).

### Security

- Replaced deprecated `request` / `request-promise` (pulled by `matrix-bot-sdk`) with a local `fetch` callback shim (`vendor/request-fetch`).
- Docker and CI install native modules from prebuilds only (`sqlite3` linuxmusl, bundled `sharp`). Compiler toolchain and system libvips are not installed. Remaining `tar` advisory is install-time unpacking of those prebuilds, not a runtime API.
- Removed unused webpack-era devDependencies (`angular2-template-loader`, `webpack-dev-server` 4, `postcss-cssnext`, loaders) and `@angularclass/hmr-loader`.

### Removed

- **angular2-toaster** — replaced by local `ToasterService` + `ngx-toastr`.

## [1.0.2] - 2026-12-05

### Changed

- Angular **19**, RxJS **7**, ng-bootstrap 18, ngx-translate 16.
- Toasts: `ngx-toastr` with compatibility shim for legacy `ToasterService` call sites.
- CKEditor: `@ckeditor/ckeditor5-angular` 7.x (Ivy-compatible) for terms editor.
- Frontend build: shared `SharedModule`, `AppRoutingModule`, Node 22-safe SCSS/CSS bundling.

### Fixed

- NgModule scope (invalid legacy `ToasterModule` / removed `BreadcrumbModule` imports).
- Telegram bridge template (`@` username) for Angular control-flow parsing.
- Production build duplicate global styles import from `AppComponent`.

## [1.0.1] - 2026-12-04

### Added

- GitHub Actions CI: build, lint, and security audit.
- `HttpClient` module using Node `fetch` instead of deprecated `request`.
- Matrix Client/Media API v3 paths with r0 fallback for Synapse 1.90+.
- Dual-path OpenID userinfo (client-server, then federation).
- `docker-compose.synapse-test.yml` and [docs/en/synapse_checklist.md](./docs/en/synapse_checklist.md).

### Changed

- Node.js requirement: **>= 20** LTS; Docker image uses Node 22 Alpine.
- Backend dependencies: `matrix-bot-sdk` 0.7.x, stable `sequelize` and `umzug`, security patches.
- Documentation for MorfeiSYS/NEXT-dimension and Synapse **>= 1.90**.

### Removed

- `request` and `request-promise` dependencies.

[1.0.3]: https://github.com/MorfeiSYS/NEXT-dimension/compare/v1.0.2...v1.0.3
[1.0.2]: https://github.com/MorfeiSYS/NEXT-dimension/compare/v1.0.1...v1.0.2
[1.0.1]: https://github.com/MorfeiSYS/NEXT-dimension/releases/tag/v1.0.1

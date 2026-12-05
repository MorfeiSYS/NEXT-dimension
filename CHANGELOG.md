# Changelog

All notable changes to NEXT-dimension are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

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
- `docker-compose.synapse-test.yml` and [test/synapse/SYNAPSE_CHECKLIST.md](./test/synapse/SYNAPSE_CHECKLIST.md).

### Changed

- Node.js requirement: **>= 20** LTS; Docker image uses Node 22 Alpine.
- Backend dependencies: `matrix-bot-sdk` 0.7.x, stable `sequelize` and `umzug`, security patches.
- Documentation for MorfeiSYS/NEXT-dimension and Synapse **>= 1.90**.

### Removed

- `request` and `request-promise` dependencies.

[1.0.3]: https://github.com/MorfeiSYS/NEXT-dimension/compare/v1.0.2...v1.0.3
[1.0.2]: https://github.com/MorfeiSYS/NEXT-dimension/compare/v1.0.1...v1.0.2
[1.0.1]: https://github.com/MorfeiSYS/NEXT-dimension/releases/tag/v1.0.1
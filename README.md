![dimension](https://t2bot.io/_matrix/media/r0/download/t2l.io/b3101d429588673087f457a4bdd52f45)

**NEXT-dimension** — maintained fork of [matrix-dimension](https://github.com/turt2live/matrix-dimension) by [MorfeiSYS](https://github.com/MorfeiSYS/NEXT-dimension): an integration manager for Matrix clients such as Element.

[![CI](https://github.com/MorfeiSYS/NEXT-dimension/actions/workflows/ci.yml/badge.svg)](https://github.com/MorfeiSYS/NEXT-dimension/actions/workflows/ci.yml)

## Status

This fork is actively maintained for modern Node.js, Synapse **1.90+**, and current Element Web. The [upstream Dimension project](https://github.com/turt2live/matrix-dimension) is archived; see **Upstream status** below.

| Component | Supported / tested |
|-----------|-------------------|
| Node.js | **>= 24** (Docker: Node 24 Alpine) |
| Synapse | **>= 1.90** (manual checklist: Synapse `1.90.x` min and `latest`) |
| Element | Web / Desktop (integration manager UI) |
| Angular (admin UI) | 22.x |

## Installing / running your own

See [docs/installing.md](./docs/installing.md) for production setup (nginx, Docker, configuration).

Quick development: [docs/local.md](./docs/local.md).

Non-federated homeservers: [docs/unfederated.md](./docs/unfederated.md) (includes client-server OpenID userinfo before federation).

### "Could not contact integrations server"

1. **Federation** — If you are not unfederated, ensure federation and HTTPS are correct. Unfederated setups: [docs/unfederated.md](./docs/unfederated.md).
2. **SRV / `.well-known`** — Dimension talks to the homeserver over HTTPS; verify delegation and federation URL.
3. **Configuration** — `homeserver` name, appservice access token, `clientServerUrl`, and optional `federationUrl` in `config/production.yaml`.
4. **Smoke test** — In Element, `/addwidget https://<your-dimension>/widgets/manager-test` in a private room.

## Do I need an integration manager?

Integration managers guide users through widgets, bridges, stickers, and bots. You may still run your own when you self-host everything, need custom integrations, or operate a closed network.

## How it works

The manager sits between clients and your integrations (bridges, bots, widgets). See upstream diagram in historical docs; architecture is unchanged from matrix-dimension.

## Development

See [DEVELOPMENT.md](./DEVELOPMENT.md). Builds: `npm ci && npm run build` (frontend and backend).

Synapse regression notes: [test/synapse/SYNAPSE_CHECKLIST.md](./test/synapse/SYNAPSE_CHECKLIST.md) and `docker-compose.synapse-test.yml`.

## Upstream status

matrix-dimension is **archived** upstream. NEXT-dimension carries security and platform updates; behavior is intended to stay compatible with Element’s integration manager flow unless noted in [CHANGELOG.md](./CHANGELOG.md).

## License

GPL-3.0 — see [LICENSE](./LICENSE).
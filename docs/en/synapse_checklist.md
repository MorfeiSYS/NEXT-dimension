# Synapse compatibility smoke checklist

Test against **Synapse >= 1.90**. Run once on `v1.90.0` (default compose service) and once with the `latest` profile.

## Setup

1. Generate Synapse config into `test/synapse` (first run only; see [Synapse docker docs](https://github.com/matrix-org/synapse/tree/develop/docker)).
2. `npm run build` && `NODE_ENV=production npm run start:apponly` with `config/development.yaml` pointing `clientServerUrl` / `federationUrl` at Synapse.
3. Point Element at the same homeserver and set the integration manager URL to Dimension.

## Checks

- [ ] `/_matrix/integrations/v1/register` completes (integrations gear / first open).
- [ ] `/addwidget` manager-test widget loads and homeserver check passes.
- [ ] Admin UI opens (gear icon) for configured admin MXID.
- [ ] Sticker or media thumbnail loads (if sticker packs enabled).
- [ ] Self-hosted webhooks bridge provisioning URL saves without error (optional).
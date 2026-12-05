## Dimension в частной / нефедеративной среде

По документации Synapse соберите конфигурацию домашнего сервера. Там, где в конфигурации по умолчанию включён listener `federation`, укажите `openid`. Например, `listeners` могут выглядеть так:
```yaml
listeners:
  - port: 8008
    bind_addresses: ['::1', '127.0.0.1']
    type: http
    x_forwarded: true
    resources:
      - names: [client, openid]
        compress: false
```

Дальше либо настройте домашний сервер так, будто федерация включена (например, создайте SRV-записи), либо укажите в Dimension `federationUrl` прямо на listener, настроенный в Synapse.

### OpenID / вход

NEXT-dimension запрашивает OpenID userinfo **сначала по client-server** (`/_matrix/client/v3/userinfo`, запасной путь r0), затем по **федерации** (`/_matrix/federation/v1/openid/userinfo`). Это подходит для Synapse, где OpenID висит на клиентском listener без публичной федерации — обычный случай нефедеративной установки, когда `federationUrl` указывает на ваш Synapse.

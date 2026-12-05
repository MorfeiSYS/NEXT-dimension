# Аутентификация / регистрация Scalar

Когда пользователь впервые нажимает «Manage Integrations», Element пытается зарегистрироваться в менеджере интеграций и получить `scalar_token`. Этим токеном дальше подписываются все запросы к менеджеру.

## `$restUrl/register`

При правильной настройке Dimension для Element это соответствует `/api/v1/scalar/register`.

Element отправляет POST на эту конечную точку с объектом OpenID примерно такого вида:
```
{
    "access_token": "ABCDEFGH",
    "token_type": "Bearer",
    "matrix_server_name": "matrix.org",
    "expires_in": 3600
}
```

`expires_in` задаётся в секундах.

По этим данным можно обратиться к API федерации на `matrix_server_name` и получить Matrix User ID (MXID) пользователя. Это GET на `http://matrix.org/_matrix/federation/v1/openid/userinfo?access_token=ABCDEFGH`. Подставьте свой домен и значение access token.

API федерации отвечает так:
```
{
    "sub": "@turt2live:matrix.org"
}
```

Дальше можно сохранить любые нужные данные. На исходный веб-запрос всё равно нужно ответить. Такого JSON достаточно:

```
{
    "scalar_token": "some_generated_string"
}
```

Дальше Element подставляет этот токен в запросы к `"integrations_ui_url"` как `?access_token=some_generated_string`.

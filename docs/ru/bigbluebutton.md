# BigBlueButton

[BigBlueButton](https://bigbluebutton.org/) — открытое ПО для видеозвонков, в первую очередь для обучения. Есть показ экрана и PDF, совместное редактирование документов, опросы и другое.

Dimension умеет встраивать встречи BigBlueButton в комнату Matrix через виджеты, двумя способами:

* [Greenlight](https://docs.bigbluebutton.org/greenlight/gl-overview.html) — фронтенд для администрирования встреч BigBlueButton: создание и завершение, приглашения ссылкой или почтой. Dimension берёт URL Greenlight и делает из него виджет, через который участники комнаты входят на встречу. Здесь Greenlight — клиент серверного API BigBlueButton, а Dimension опирается на URL Greenlight, чтобы пользователи Matrix могли присоединиться.
* Либо Dimension подключается к BigBlueButton напрямую и сам создаёт встречи. Нужен свой сервер BigBlueButton, которым Dimension разрешено управлять. Тогда встречу можно начать, не выходя из клиента Matrix, и не поднимать Greenlight. Этим же способом кнопка «Video Call» в Element может открывать встречу.

В первом случае Dimension можно дать URL Greenlight на любой публичный экземпляр Greenlight/BigBlueButton. Во втором Dimension говорит только с тем сервером BigBlueButton, который ему настроен.

## Как пользоваться

### URL Greenlight

Дополнительная настройка Dimension не нужна.

* Откройте менеджер интеграций и добавьте виджет BigBlueButton.
* Вставьте URL из Greenlight. Вид: `https://bbb.example.com/abc-def-ghi`.
* Нажмите «Add Widget».

Участники комнаты увидят виджет BigBlueButton. Внутри него «Join Conference» ведёт на встречу.

### Dimension сам создаёт встречи (кнопка Video Call в Element)

Заполните секцию `bigbluebutton` в конфиге Dimension. `apiBaseUrl` и `sharedSecret` должны соответствовать вашему серверу BigBlueButton.

Element можно настроить так, чтобы он просил Dimension начать встречу без правок клиента. Добавьте в файл [`.well-known` клиента](https://spec.matrix.org/latest/client-server-api/#get-well-known-matrix-client) домашнего сервера:

```json
"io.element.call_behaviour": {
    "widget_build_url": "https://dimension.example.com/api/v1/dimension/bigbluebutton/widget_state",
}
```

Закройте и снова откройте Element, чтобы он подхватил новое поведение.

Кнопка Video Call в комнате, где больше двух пользователей, должна создать встречу BigBlueButton. BigBlueButton сам завершает встречу, когда все вышли (через минуту-две). Если все ушли, виджет нужно создать заново, чтобы открыть новую встречу.

Встречи защищены сгенерированным паролем, он лежит в событии состояния виджета. Попасть на встречу можно из комнаты или если кто-то из комнаты передаст эти данные. Все, кто входит, получают права модератора; позже это могут привязать к power level комнаты.

### Если что-то не работает

Код в последний раз проверяли на [docker-образе BigBlueButton v2.3](https://github.com/bigbluebutton/docker/).

#### URL Greenlight

Если что-то сломается, напишите нам.

#### Dimension создаёт встречи

*Пользователи видят 401 Unknown Session, когда входят на встречу!*

У BigBlueButton (по крайней мере у [docker-образа](https://github.com/bigbluebutton/docker)) странная ошибка: вызов API [`/join`](https://docs.bigbluebutton.org/dev/api.html#join) не может проверить session ID, *который он только что вам вернул*. Обсуждение в [issue](https://github.com/bigbluebutton/bigbluebutton/issues/6343) и [здесь](https://groups.google.com/forum/#!topic/bigbluebutton-dev/TkjyUZP_gO8). **Если приходят ошибки invalid session ID**, обходной путь — `allowRequestsWithoutSession=true` в `/usr/share/bbb-web/WEB-INF/classes/bigbluebutton.properties` (в контейнере `bbb-docker_bbb-web` для docker).

*Образ BigBlueButton docker, вход занимает 20–30 секунд. Почему так медленно?*

Похоже, контейнер nginx BigBlueButton пытается достучаться до нескольких экземпляров html5-frontend, а у вас запущены один или два. nginx ждёт таймаута каждого запроса и только потом отдаёт ответ. Лишние upstream в конфиге nginx внутри контейнеров можно убрать и убрать ожидание. Это всё же нужно чинить в upstream.

*Иногда пишет, что встречи нет. Куда она делась?*

Как сказано выше, сервер BigBlueButton сам удаляет встречу, когда все вышли. Убрать виджет в этот момент мы пока не умеем. Кто-то с правами в комнате должен создать виджет заново и тем самым новую встречу.

## Как это устроено

### URL Greenlight

Пояснение [здесь](https://github.com/turt2live/matrix-dimension/blob/70608c2a96a11953e0bf3bf197bb81d852df801d/src/api/dimension/DimensionBigBlueButtonService.ts#L28-L111).

### Dimension создаёт встречи

Клиент Matrix создаёт виджет событием состояния с нужными полями. Чтобы получить содержимое события, в которое встроена встреча BigBlueButton, клиент вызывает `GET /api/v1/dimension/bigbluebutton/widget_state?roomId=!room:domain` у Dimension. Пример ответа:

```json
{
  "widget_id": "24faa4cfd11d3b915664b7b393866974517014d43e5e682f8c930ec3fbaac337",
  "widget": {
    "creatorUserId": "@dimension:localhost",
    "id": "24faa4cfd11d3b915664b7b393866974517014d43e5e682f8c930ec3fbaac337",
    "type": "m.custom",
    "waitForIframeLoad": true,
    "name": "BigBlueButton Conference",
    "avatar_url": "mxc://t2bot.io/be1650140620d8bb61a8cf5baeb05f24a734434c",
    "url": "https://dimension.example.com/widgets/bigbluebutton?widgetId=$matrix_widget_id&roomId=$matrix_room_id&createMeeting=true&displayName=$matrix_display_name&avatarUrl=$matrix_avatar_url&userId=$matrix_user_id&meetingId=GsmiDReG&meetingPassword=dvKIv7EX&auth=$openidtoken-jwt",
    "data": {
      "title": "Join the conference"
    }
  },
  "layout": {
    "container": "top",
    "index": 0,
    "width": 65,
    "height": 50
  }
}
```

Словарь `widget` из ответа кладётся в `content` события состояния виджета. Пример такого события:

```json
{
  "type": "im.vector.modular.widgets",
  "sender": "@admin:localhost",
  "content": {
    "creatorUserId": "@admin:localhost",
    "id": "24faa4cfd11d3b915664b7b393866974517014d43e5e682f8c930ec3fbaac337",
    "type": "m.custom",
    "waitForIframeLoad": true,
    "name": "BigBlueButton Conference",
    "avatar_url": "mxc://t2bot.io/be1650140620d8bb61a8cf5baeb05f24a734434c",
    "url": "https://dimension.example.com/widgets/bigbluebutton?widgetId=$matrix_widget_id&roomId=$matrix_room_id&createMeeting=true&displayName=$matrix_display_name&avatarUrl=$matrix_avatar_url&userId=$matrix_user_id&meetingId=GsmiDReG&meetingPassword=dvKIv7EX&auth=$openidtoken-jwt",
    "data": {
      "title": "Join the conference"
    },
    "roomId": "!ZsCMQAoIIHgOlXMzwX:localhost",
    "eventId": "$2RbnJDUPFIMTDVda_-Z01lyZt30W-bZnw3z7CFIRWKQ"
  },
  "state_key": "24faa4cfd11d3b915664b7b393866974517014d43e5e682f8c930ec3fbaac337",
  "origin_server_ts": 1620386456620,
  "unsigned": {
    "age": 96
  },
  "event_id": "$2RbnJDUPFIMTDVda_-Z01lyZt30W-bZnw3z7CFIRWKQ",
  "room_id": "!ZsCMQAoIIHgOlXMzwX:localhost"
}
```

Пока обслуживается вызов `/widget_state`, Dimension создаёт встречу BigBlueButton через [API `/create`](https://docs.bigbluebutton.org/dev/api.html#create). В ответ приходят ID встречи и два пароля: «attendee» и «moderator». Любой из них можно вернуть пользователю, он попадёт в событие состояния виджета. Сейчас возвращается пароль модератора. Он есть в поле `url` как query-параметр. Эти параметры виджет получает при загрузке и подставляет в следующие вызовы Dimension.

Дальше виджет берёт meetingID, пароль и данные пользователя (displayname, userID, avatarURL) и вызывает `POST /api/v1/dimension/bigbluebutton/getJoinUrl`. Dimension собирает URL для [API `/join`](https://docs.bigbluebutton.org/dev/api.html#join) и отвечает так:

```json
{
  "url": "https://bbb.example.com/bigbluebutton/api/join?meetingID=2QdrCVAl&password=yX2w587M&fullName=bob%20(%40bob%3Aexample.com)&userID=%40bob%3Aexample.com&checksum=fa35ecdf711478423bf5173cb81c5b2e0e9e59bb8779811b614a44645ee94d89"
}
```

Виджет встраивает и загружает этот URL — так происходит вход на встречу.

Если все вышли, BigBlueButton сам убирает встречу на сервере. Виджет в комнате остаётся. Если войти снова, пользователь узнает, что нужна новая встреча. Dimension в `/getJoinUrl` проверяет, что встреча ещё идёт, через [API `getMeetingInfo`](https://docs.bigbluebutton.org/dev/api.html#getmeetinginfo):

* Текущей или прошлой встречи с таким ID нет — виджету вернётся:

  ```json
  {
    "jsonResponse": {
      "error": "This meeting does not exist.",
      "dim_errcode": "UNKNOWN_MEETING_ID",
      "errcode": "UNKNOWN_MEETING_ID"
    },
    "statusCode": 400,
    "errorCode": "UNKNOWN_MEETING_ID"
  }
  ```
* Встреча есть, но `running` равен `false` и `endTime` не 0. Тогда встреча была, но уже не идёт. Виджету вернётся:

  ```json
  {
    "jsonResponse": {
      "error": "This meeting does not exist.",
      "dim_errcode": "MEETING_HAS_ENDED",
      "errcode": "MEETING_HAS_ENDED"
    },
    "statusCode": 400,
    "errorCode": "MEETING_HAS_ENDED"
  }
  ```

В обоих случаях виджет показывает, что нужно создать новую встречу.

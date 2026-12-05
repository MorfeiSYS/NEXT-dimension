# Клиентский API Scalar (Element)

Scalar и Element общаются cross-origin сообщениями в формате из этого документа. Исходники слоя сообщений в Element — [здесь](https://github.com/matrix-org/matrix-react-sdk/blob/develop/src/ScalarMessaging.js). Через этот API менеджер интеграций приглашает пользователей, читает базовое состояние и ограниченно работает с комнатой. API специально урезан, чтобы чужой домен не получил полный контроль над Element.

## Как установить связь

Element сам открывает канал для входящих сообщений. Менеджер интеграций должен сделать то же самое, чтобы говорить с Element. Пример на JavaScript:

```
window.addEventListener("message", function(event) {
  if (!event.data || !event.data.response) return; // некорректно
  if (event.data.error) throw new Error(event.data.error); // TODO: обработать ошибку лучше

  // TODO: разобрать ответ
});

function sendMessage(action, roomId, userId, otherFields) {
  if (!otherFields) otherFields = {};

  var request = otherFields;
  request["user_id"] = userId;
  request["room_id"] = roomId;
  request["action"] = action;

  window.opener.postMessage(request, "*"); // "*" уходит во все origin
}
```

## Формат ответа

На любой запрос ответ приходит вместе с самим запросом. Например, если отправить такое:
```
{
  "action": "invite",
  "room_id": "!curbf:matrix.org",
  "user_id": "@voyager:t2bot.io"
}
```
в ответ можно ждать объект такого вида:
```
{
  "action": "invite",
  "room_id": "!curbf:matrix.org",
  "user_id": "@voyager:t2bot.io",
  "response": {
    "success": true
  }
}
```

### Ошибки

Ответ с ошибкой всегда имеет такую структуру в `response`:
```
{
  "error": {
    "message": "Something went wrong",
    "_error": <original Error object>
  }
}
```

## Действия

Примеры ниже предполагают вспомогательную функцию из раздела «Как установить связь».

### Приглашение пользователей

**Действие**: `"invite"`
**Обязательные параметры**:
* `room_id` — куда пригласить пользователя
* `user_id` — кого пригласить

**Пример вызова**:
```
sendMessage("invite", "!curbf:matrix.org", "@voyager:t2bot.io");
```

**Успешный ответ**:
```
{
  "action": "invite",
  "room_id": "!curbf:matrix.org",
  "user_id": "@voyager:t2bot.io",
  "response": {
    "success": true
  }
}
```

### Состояние участия пользователя

**Действие**: `"membership_state"`
**Обязательные параметры**:
* `room_id` — где искать пользователя
* `user_id` — кого искать

**Пример вызова**:
```
sendMessage("membership_state", "!curbf:matrix.org", "@voyager:t2bot.io");
```

**Успешный ответ**:
```
{
  "action": "membership_state",
  "room_id": "!curbf:matrix.org",
  "user_id": "@voyager:t2bot.io",
  "response": {
    "membership": "join",
    "avatar_url": "mxc://t2bot.io/hcSELkhLCNMRxLLTXKffPPSn",
    "displayname": "Matrix Traveler"
  }
}
```

*Примечание*: `response` — это содержимое события состояния `m.room.member`. Если пользователя нет в комнате, может вернуться ошибка.

### Текущие параметры бота

**Действие**: `"bot_options"`
**Обязательные параметры**:
* `room_id` — где искать параметры
* `user_id` — бот (пользователь), чьи параметры читать

**Пример вызова**:
```
sendMessage("bot_options", "!curbf:matrix.org", "@voyager:t2bot.io");
```

**Успешный ответ**:
```
{
  "action": "bot_options",
  "room_id": "!curbf:matrix.org",
  "user_id": "@voyager:t2bot.io",
  "response": {
    "botOption": "hello world"
  }
}
```

*Примечание*: `response` — это содержимое события состояния `m.room.bot.options`. Его задают через `set_bot_options`.

### Запись параметров бота

**Действие**: `"set_bot_options"`
**Обязательные параметры**:
* `room_id` — где записать параметры
* `user_id` — бот (пользователь), чьи параметры записать
* `content` — параметры (дополнительные данные)

**Пример вызова**:
```
sendMessage("set_bot_options", "!curbf:matrix.org", "@voyager:t2bot.io", {content: {botOption: 'hello world'}});
```

**Успешный ответ**:
```
{
  "action": "set_bot_options",
  "room_id": "!curbf:matrix.org",
  "user_id": "@voyager:t2bot.io",
  "content": {
    "botOption": "hello world"
  },
  "response": {
    "success": true
  }
}
```

*Примечание*: параметры пишутся в событие состояния `m.room.bot.options` с ключом бота/пользователя.

### Power level бота

**Действие**: `"set_bot_power"`
**Обязательные параметры**:
* `room_id` — где записать параметры
* `user_id` — бот (пользователь), чьи параметры записать
* `level` — power level бота (целое)

**Пример вызова**:
```
sendMessage("set_bot_power", "!curbf:matrix.org", "@voyager:t2bot.io", {level: 50});
```

**Успешный ответ**:
```
{
  "action": "set_bot_power",
  "room_id": "!curbf:matrix.org",
  "user_id": "@voyager:t2bot.io",
  "level": 50,
  "response": {
    "success": true
  }
}
```

### Правила входа в комнату

**Действие**: `"join_rules_state"`
**Обязательные параметры**:
* `room_id` — где записать параметры

**Пример вызова**:
```
sendMessage("join_rules_state", "!curbf:matrix.org");
```

**Успешный ответ**:
```
{
  "action": "join_rules_state",
  "room_id": "!curbf:matrix.org",
  "response": {
    "join_rule": "public"
  }
}
```

*Примечание*: возвращается содержимое события состояния `m.room.join_rules` комнаты.

### Состояние plumbing комнаты

**Действие**: `"set_plumbing_state"`
**Обязательные параметры**:
* `room_id` — где записать параметры
* `status` — состояние plumbing (строка)

**Пример вызова**:
```
sendMessage("set_plumbing_state", "!curbf:matrix.org", null, {status:"whatever"});
```

**Успешный ответ**:
```
{
  "action": "set_plumbing_state",
  "room_id": "!curbf:matrix.org",
  "status": "whatever",
  "response": {
    "success": true
  }
}
```

*Примечание*: записывается событие состояния `m.room.plumbing` комнаты.

### Число людей в комнате

**Действие**: `"get_membership_count"`
**Обязательные параметры**:
* `room_id` — комната, в которой считать участников

**Пример вызова**:
```
sendMessage("get_membership_count", "!curbf:matrix.org");
```

**Успешный ответ**:
```
{
  "action": "get_membership_count",
  "room_id": "!curbf:matrix.org",
  "response": 78
}
```

### Может ли пользователь отправить событие

**Действие**: `"can_send_event"`
**Обязательные параметры**:
* `room_id` — комната, в которой считать участников
* `event_type` — тип события, которое хотят отправить
* `is_state` — true, если это событие состояния

**Пример вызова**:
```
sendMessage("can_send_event", "!curbf:matrix.org", null, {event_type: "m.room.message", is_state: false});
```

**Успешный ответ**:
```
{
  "action": "get_membership_count",
  "room_id": "!curbf:matrix.org",
  "event_type": "m.room.message",
  "is_state": false,
  "response": true
}
```

### Виджеты в комнате

**Действие**: `"get_widgets"`
**Обязательные параметры**:
* `room_id` — где искать виджеты

**Пример вызова**:
```
sendMessage("get_widgets", "!curbf:matrix.org");
```

**Успешный ответ**:
```
{
  "action": "get_widgets",
  "room_id": "!curbf:matrix.org",
  "response: [{
    "type": "im.vector.modular.widgets",
    "state_key": "widget1",
    "content": {
      "type": "grafana",
      "url": "https://somewhere.com",
      "name": "Dashboard",
      "data": {"key": "val"}
    },
    "room_id": "!curbf:matrix.org",
    "sender": "@travis:t2l.io"
  }]
}
```

### Добавление, правка или удаление виджета

**Действие**: `"set_widget"`
**Обязательные параметры**:
* `"room_id"` — комната
* `"widget_id"` — произвольный уникальный utf8-идентификатор виджета (отличает правку от добавления)
* `"url"` — URL для iframe (null удаляет виджет). Часть значений подменяется:
  * `$matrix_user_id` — ID текущего пользователя (это не способ авторизовать пользователя для виджета)
  * `$matrix_room_id` — ID текущей комнаты
  * `$matrix_display_name` — отображаемое имя текущего пользователя
  * `$matrix_avatar_url` — URL аватара текущего пользователя (http, не mxc)
  * `$key` — значение `key` в объекте `data`
* `"type"` — тип виджета. В Scalar поддерживаются:
  * `grafana`
  * `youtube`
  * `jitsi`
  * `googledocs`
  * `etherpad`
  * `customwidget`
* `"name"` — необязательная человекочитаемая строка (например «Dashboard»)
* `"data"` — необязательные пары ключ-значение. Дописываются к iframe. Часть значений служебные:

**Пример вызова**:
```
// Добавление
sendMessage("set_widget", "!curbf:matrix.org", null, {
  widget_id: "my_cool_widget",
  type: "grafana",
  url: "https://somewhere.com",
  name: "Dashboard",
  data: {
    "userId": "$mxUserId"
  }
});

// Правка
// Нужны все поля. Необязательное поле всё равно должно быть задано или быть undefined
sendMessage("set_widget", "!curbf:matrix.org", null, {
  widget_id: "my_cool_widget",
  type: "grafana",
  url: "https://somewhere.else.com",
  name: "New Dashboard",
  data: {
    "userId": "$mxUserId"
  }
});

// Удаление
sendMessage("set_widget", "!curbf:matrix.org", null, {
  widget_id: "my_cool_widget",
  type: "grafana",
  url: null
  // при удалении остальные поля не нужны
});
```

**Успешный ответ**:
```
{
  "action": "set_widget",
  "room_id": "!curbf:matrix.org",
  "url": "https://somewhere.com",
  "type": "example",
  "response": {
    "success": true
  }
}
```

*Примечание*: виджеты описаны командой matrix.org [в этом Google Doc](https://docs.google.com/document/d/1TiWNDcEOULeRYQpkJHQDjgIW32ohIJSi5MKv9oRdzCo/edit). Это источник истины по структуре события и использованию.
*Примечание*: `scalar_token` дописывается в query string, если URL виджета совпадает с URL API менеджера интеграций (в Element)

### Шифрование комнаты

**Действие**: `"get_room_enc_state"`
**Обязательные параметры**:
* `room_id` — какую комнату проверить

**Пример вызова**:
```
sendMessage("get_room_enc_state", "!curbf:matrix.org");
```

**Успешный ответ**:
```
{
  "action": "get_room_enc_state",
  "room_id": "!curbf:matrix.org",
  "response: false
}
```

### Закрытие менеджера интеграций (scalar)

**Действие**: `"close_scalar"`
**Обязательные параметры**:
* *нет*

**Пример вызова**:
```
sendMessage("close_scalar");
```

**Успешный ответ**:
```
{
  "action": "close_scalar",
  "response": null
}
```

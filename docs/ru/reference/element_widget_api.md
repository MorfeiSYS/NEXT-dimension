# API виджетов Element

Виджеты и Element общаются cross-origin сообщениями в формате из этого документа. Виджетам доступен весь клиентский API Scalar, но обычно эти конечные точки не нужны. Element даёт отдельный API отдельным виджетам, до которого менеджер интеграций не дотягивается. Исходники слоя сообщений виджетов в Element — [здесь](https://github.com/matrix-org/matrix-react-sdk/blob/develop/src/WidgetMessaging.js). API ограничен, чтобы чужой виджет не мог захватить экземпляр Element.

**Примечание**: текст во многом устарел, сейчас это лучше описано в спецификации Matrix. Подробности: https://github.com/matrix-org/matrix-doc/issues/1236.

## Как установить связь

Element сам открывает канал для входящих сообщений. Виджет должен сделать то же самое, чтобы говорить с Element. Пример на JavaScript:

```
window.addEventListener("message", function(event) {
  if (!event.data || !event.data.response) return; // invalid
  if (event.data.error) throw new Error(event.data.error); // TODO: Better error handling

  // TODO: Process response
});

function sendMessage(action, widgetId, otherFields) {
  if (!otherFields) otherFields = {};

  var request = otherFields;
  request["widgetId"] = widgetId;
  request["action"] = action;
  request["api"] = "widget";

  window.opener.postMessage(request, "*"); // "*" posts to all origins
}
```

## Формат ответа

На любой запрос ответ приходит вместе с самим запросом. Если отправить такое:

```
{
  "api": "widget",
  "action": "api_version",
  "widgetId": "dimension-my-cool-widget"
}
```
в ответ можно ждать объект такого вида:
```
{
  "api": "widget",
  "action": "api_version",
  "widgetId": "dimension-my-cool-widget"
  "response": {
    "version": "0.0.1"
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

### Версии / журнал изменений

Версии следуют semantic versioning. У действий ниже указано, в какой версии они появились. Журнал здесь для удобства.

**v0.0.1**
* Первый выпуск
* Добавлено действие `api_version`
* Добавлено действие `supported_api_versions`
* Добавлено действие `content_loaded`

## Действия

Примеры ниже предполагают вспомогательную функцию из раздела «Как установить связь».

### Текущая версия API

**Действие**: `"api_version"`
**Появилось в версии**: 0.0.1
**Обязательные параметры**:
* `widgetId` — виджет, который делает запрос

**Пример вызова**:
```
sendMessage("api_version", "dimension-my-cool-widget");
```

**Успешный ответ**:
```
{
  "api": "widget",
  "action": "api_version",
  "widgetId": "dimension-my-cool-widget",
  "response": {
    "version": "0.0.1"
  }
}
```

### Поддерживаемые версии API

**Действие**: `"supported_api_versions"`
**Появилось в версии**: 0.0.1
**Обязательные параметры**:
* `widgetId` — виджет, который делает запрос

**Пример вызова**:
```
sendMessage("supported_api_versions", "dimension-my-cool-widget");
```

**Успешный ответ**:
```
{
  "api": "widget",
  "action": "supported_api_versions",
  "widgetId": "dimension-my-cool-widget",
  "response": {
    "supported_versions": ["0.0.1"]
  }
}
```

### Виджет сообщает, что содержимое загружено

**Действие**: `"content_loaded"`
**Появилось в версии**: 0.0.1
**Обязательные параметры**:
* `widgetId` — виджет, который делает запрос

**Пример вызова**:
```
sendMessage("content_loaded", "dimension-my-cool-widget");
```

**Успешный ответ**:
```
{
  "api": "widget",
  "action": "content_loaded",
  "widgetId": "dimension-my-cool-widget",
  "response": {
    "success": true
  }
}
```

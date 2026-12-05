## Свои наборы стикеров

Делитесь стикерами и собирайте свой набор. Dimension это поддерживает.

### Создание набора стикеров

1. Начните разговор с [@stickers:t2bot.io](https://matrix.to/#/@stickers:t2bot.io)
2. Отправьте `!stickers newpack` и следуйте инструкциям.
3. Поделитесь URL с друзьями.

### Как добавить набор в выбор стикеров

1. Убедитесь, что менеджер интеграций — Dimension.
2. Откройте выбор стикеров (значок смайла рядом с полем сообщения).
3. Нажмите Edit справа сверху.
4. Вставьте URL набора и нажмите «Add Stickerpack».
5. Закройте Dimension и пользуйтесь стикерами.

### Администратору: включить свои наборы / свой менеджер стикеров

В конфигурации Dimension должна быть такая секция:

```yaml
# Custom sticker pack options.
# Largely based on https://github.com/turt2live/matrix-sticker-manager
stickers:
  # Whether or not to allow people to add custom sticker packs
  enabled: true

  # The sticker manager bot to promote
  stickerBot: "@stickers:t2bot.io"

  # The sticker manager URL to promote
  managerUrl: "https://stickers.t2bot.io"
```

Если `enabled` равен `true`, пользователи могут добавлять свои наборы в выбор. Своим стикерам часто нужна федерация, поэтому в нефедеративной или закрытой среде лучше поднять отдельный [turt2live/matrix-sticker-manager](https://github.com/turt2live/matrix-sticker-manager) — тот же проект, на котором работает `@stickers:t2bot.io`. `stickerBot` — учётная запись этого менеджера, `managerUrl` — его базовый URL.

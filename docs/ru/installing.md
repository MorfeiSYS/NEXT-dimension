## Установка NEXT-dimension

> **Форк:** [MorfeiSYS/NEXT-dimension](https://github.com/MorfeiSYS/NEXT-dimension). Нужны **Node.js >= 24**, **npm >= 10** и **Synapse >= 1.90** (см. [synapse_checklist.md](./synapse_checklist.md)).

**Примечание**: сейчас Dimension поддерживается только в Element Web и Desktop. При желании его можно использовать в других клиентах или в Element iOS/Android, но работа не гарантируется. В будущем это должен закрыть [спецификация менеджера интеграций](https://github.com/turt2live/matrix-dimension/issues/262).

Способов установки несколько. Самый простой зависит от того, как у вас подняты Element и домашний сервер. Если вы используете [matrix-docker-ansible-deploy](https://github.com/spantaleev/matrix-docker-ansible-deploy), настройки Dimension там уже есть.

### Шаг 0. Требования

Нужны работающий домашний сервер (например [Synapse](https://github.com/matrix-org/synapse)) и клиент для доступа к Dimension. Сейчас это [Element Web или Desktop](https://element.io).

Кроме того, Dimension нужно разместить на отдельном домене. Если домашний сервер, например, example.org, для Dimension лучше взять dimension.example.org.

Дальше предполагается, что nginx отдаёт Element, домашний сервер и Dimension. Базовая схема до настройки Dimension:

```conf
server {
    # Simple configuration for Synapse. Consult the Synapse documentation for however you would
    # like to run your homeserver.
    server_name example.org;
    listen 443 ssl;
    listen [::]:443 ssl;

    location /_matrix {
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_pass http://localhost:8008;
    }
}

server {
    # Simple configuration for serving Element
    server_name chat.example.org;
    listen 443 ssl;
    listen [::]:443 ssl;

    root /var/www/html;
    index index.html;

    location / {
        try_files $uri $uri/ =404.html;
    }
}
```

Параметры SSL не показаны. [Let's Encrypt с nginx](https://www.digitalocean.com/community/tutorials/how-to-secure-nginx-with-let-s-encrypt-on-ubuntu-18-04) настраивается довольно прямолинейно.

**Примечание**: в нефедеративной среде понадобится дополнительная настройка. См. [unfederated.md](./unfederated.md).

### Шаг 1. Docker или своя сборка

Соберите образ из этого репозитория (`docker build -t next-dimension .`) или опубликуйте свой тег. Образ берёт готовые бинарники `sqlite3` и `sharp` и не ставит компилятор C и системный libvips. Образы upstream `turt2live/matrix-dimension` устарели, для этого форка их лучше не использовать.

Если ставите Docker, создайте каталог `/etc/dimension` (или любой другой — главное, запомнить путь).

Для своей сборки нужны **Node 24+**, **npm 10+** и около **4 ГБ RAM** на production-сборку фронтенда:

```bash
git clone https://github.com/MorfeiSYS/NEXT-dimension.git
cd NEXT-dimension
npm ci
npm run build
```

### Шаг 2. Настройка Dimension

**Docker**: по образцу [config/default.yaml](../../config/default.yaml) создайте `/etc/dimension/config.yaml`.

**Своя сборка**: скопируйте `config/default.yaml` в `config/production.yaml`.


После создания файла откройте его в редакторе вроде `nano` и заполните поля. Не забудьте добавить свой user ID в список администраторов — это понадобится дальше.

В Docker оставьте `port` и `address` секции `web` как есть. Dimension поддерживает SQLite и PostgreSQL. Для SQLite секция `database` должна выглядеть так:
```yaml
database:
    file: "/data/dimension.db"
    botData: "/data/bot.json"
```

или для PostgreSQL:
```yaml
database:
    uri: "postgres://admin:password@localhost:5432/matrix-dimension"
    botData: "/data/bot.json"
```

### Шаг 3. Запуск Dimension

**Docker**:
```bash
docker run -d --name dimension -p 127.0.0.1:8184:8184 -v /etc/dimension:/data next-dimension
```

**Своя сборка**:
```bash
NODE_ENV=production npm run start:app
```

Если всё прошло хорошо, Dimension уже запущен, но настройку ещё нужно закончить.

### Шаг 4. Настройка nginx

Добавьте новый `server` в nginx:
```conf
server {
    server_name dimension.example.org;
    listen 443 ssl;
    listen [::]:443 ssl;

    root /var/www/html;
    index index.html;

    location / {
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_pass http://localhost:8184;
    }
}
```

После этого перезагрузите или перезапустите nginx.

### Шаг 5. Последние шаги

Если всё по плану, по адресу `https://dimension.example.org` будут инструкции по настройке Element. Если их нет, конфигурация работает не так, как задумано: перепроверьте настройки и зайдите в [#dimension:t2bot.io](https://matrix.to/#/#dimension:t2bot.io).

После настройки Element нажмите кнопку интеграций (четыре квадрата в правом верхнем углу комнаты), затем значок шестерёнки. Если шестерёнки нет, ваш пользователь не администратор в конфиге. Здесь включаются интеграции: по умолчанию Dimension ничего не включает.

### Шаг 6. Обновление и перезапуск Dimension

**Docker** (пересоберите образ из этого форка — **не** используйте `turt2live/matrix-dimension`: образ в этом реестре относится к архивному upstream и для NEXT-dimension не поддерживается):

```bash
git pull
docker build -t next-dimension .
docker stop dimension
docker rm dimension
docker run -d --name dimension -p 127.0.0.1:8184:8184 -v /etc/dimension:/data next-dimension
```

В `docker run` укажите те же порты, тома и переменные окружения, что в шаге 3. Если вы публикуете свой тег в реестре, сделайте `docker pull ваш-реестр/next-dimension:тег` и пересоздайте контейнер из этого образа вместо сборки на хосте.

**Своя сборка**:
```bash
# Kill the running Dimension process, then...

git pull
npm install
npm run build
NODE_ENV=production npm run start:app
```

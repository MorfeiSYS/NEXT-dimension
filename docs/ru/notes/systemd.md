# Интеграция с systemd

Запуск Dimension как службы systemd и автозапуск при загрузке системы.

* Возьмите unit из [config/systemd.matrix-dimension.service](../../../config/systemd.matrix-dimension.service) и положите его в `/etc/systemd/system/matrix-dimension.service` (поправьте `WorkingDirectory` и пользователя под свою установку).

* Включите и запустите службу

```
$ systemctl enable matrix-dimension.service
Created symlink /etc/systemd/system/default.target.wants/matrix-dimension.service → /etc/systemd/system/matrix-dimension.service.
```

* Запустите её и проверьте статус на ошибки
```
$ systemctl start matrix-dimension.service
$ systemctl status matrix-dimension.service
```

* Если файл службы менялся, перечитайте systemd
```
$ systemctl daemon-reload
$ systemctl restart matrix-dimension.service
```

* Логи
```
$ tail -f /var/log/syslog | grep matrix-dimension
Jun 28 21:07:04 server1 matrix-dimension[913]: Jun-28-2018 21:07:04.582 +00:00 error [BridgeStore] connect ECONNREFUSED <uri snip>
Jun 28 21:07:04 server1 matrix-dimension[913]: Error: connect ECONNREFUSED <uri snip>
Jun 28 21:07:04 server1 matrix-dimension[913]:     at Object._errnoException (util.js:1022:11)
Jun 28 21:07:04 server1 matrix-dimension[913]:     at _exceptionWithHostPort (util.js:1044:20)
Jun 28 21:07:04 server1 matrix-dimension[913]:     at TCPConnectWrap.afterConnect [as oncomplete] (net.js:1198:14)
```

## Ссылки
* [freedesktop.org](https://www.freedesktop.org/software/systemd/man/systemd.exec.html#Options)
* [axllent.org](https://www.axllent.org/docs/view/nodejs-service-with-systemd/)
* [digitalocean.com](https://www.digitalocean.com/community/tutorials/how-to-use-systemctl-to-manage-systemd-services-and-units)

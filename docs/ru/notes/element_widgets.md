# Виджеты Element

Element особо взаимодействует с менеджером интеграций, чтобы интерфейс оставался цельным.


### Кнопка Edit Widget

В итоге открывается `$scalar_ui_url?integ_id=...&screen=...` вместе с обычными параметрами scalar token и ID комнаты.

**Известные значения `screen`**:
* `type_jitsi`
* `type_etherpad`
* `type_grafana`
* `type_youtube`
* `type_googledocs` — возможно, ошибка? См. [vector-im/riot-web#4917](https://github.com/vector-im/riot-web/issues/4917)
* `type_customwidget`

### Права

* Создателей виджета не спрашивают разрешение на загрузку
* Удалять виджеты могут только те, кому разрешено их добавлять (иначе отзывается только разрешение)
* Править виджет может только его создатель

# Ключи памяти и библиотек: просмотр и правка

Инструкция для ветки `qwen-coder-roses-v2` (build 1.2.0). Всё делается в браузере, установка софта не нужна.

---

## 0. Что где лежит

Комбайн — один HTML-файл, открывается по `file://`. Всё его состояние живёт в `localStorage` браузера. Ключи ветки начинаются с `mdxc:roses:` — это пространство имён, отдельное от `main` (там ключи `mdxc:`).

| Ключ | Что хранит | Структура |
| --- | --- | --- |
| `mdxc:roses:tags_lib` | библиотека тегов | `[{ "tag": "R.Centifolia", "count": 3 }]` |
| `mdxc:roses:authors_lib` | библиотека авторов | `[{ "author": "annachurasheva", "count": 2, "note": "автор блога" }]` |
| `mdxc:roses:used_abbrlinks` | использованные abbrlink (защита от дублей) | `["istoricheskie-rozy-v-krymu"]` |
| `mdxc:roses:tags` | последнее значение поля «Теги» | строка |
| `mdxc:roses:authors` | последнее значение поля «Авторы» | строка |
| `mdxc:roses:abbrlink` | последнее значение поля «Abbrlink» | строка |
| `mdxc:roses:pin`, `mdxc:roses:draft`, `mdxc:roses:toc`, `mdxc:roses:lang` | память дропдаунов и pin | строка |

**Ключи `main`** — `mdxc:tags`, `mdxc:authors`, `mdxc:abbrlink`, `mdxc:used_abbrlinks` — не трогать: они принадлежат комбайну донора, ветка их не читает и не удаляет.

Правка ключей руками нужна редко: счётчики растут сами при «Скачать .md», записи удаляются крестиком на кнопке, имя и аннотация автора правятся кнопкой «Редактировать». Инструкция — для случаев, которые интерфейс не покрывает: обнулить счётчик, поправить битый JSON, снять копию библиотеки.

---

## 1. Открыть консоль

1. Открыть комбайн в Edge — тем же способом, что обычно (`Run-MDX-roses.ps1`, закладка или двойной клик).
2. `F12` → вкладка **Console**.
3. Вставлять команды ниже и нажимать `Enter`.

Консоль работает и на `file://`, ограничений нет.

**Правка идёт в том профиле, где открыт комбайн.** Если открыть файл в другом профиле — там будут другие (или пустые) ключи.

---

## 2. Посмотреть, что лежит

Все ключи ветки:

```js
Object.keys(localStorage).filter(k => k.startsWith('mdxc:roses:')).sort()
```

Библиотека тегов — списком:

```js
JSON.parse(localStorage.getItem('mdxc:roses:tags_lib') || '[]')
```

Библиотека тегов — таблицей (читается лучше):

```js
console.table(JSON.parse(localStorage.getItem('mdxc:roses:tags_lib') || '[]'))
```

Библиотека авторов:

```js
console.table(JSON.parse(localStorage.getItem('mdxc:roses:authors_lib') || '[]'))
```

---

## 3. Правка записей

После любой правки — **перезагрузить страницу** (`Ctrl+R`). Интерфейс держит библиотеку в памяти и без перезагрузки покажет старое состояние.

### Обнулить счётчик тега

```js
const tags = JSON.parse(localStorage.getItem('mdxc:roses:tags_lib') || '[]');
const t = tags.find(x => x.tag === 'R.Centifolia');
if (t) t.count = 0;
localStorage.setItem('mdxc:roses:tags_lib', JSON.stringify(tags));
```

### Удалить запись (опечатка, устаревший тег)

```js
const tags = JSON.parse(localStorage.getItem('mdxc:roses:tags_lib') || '[]');
localStorage.setItem('mdxc:roses:tags_lib', JSON.stringify(tags.filter(x => x.tag !== 'Опечатка')));
```

### Переименовать тег

В комбайне переименования тегов нет — только удаление и ввод заново. Через консоль:

```js
const tags = JSON.parse(localStorage.getItem('mdxc:roses:tags_lib') || '[]');
const t = tags.find(x => x.tag === 'Старое имя');
if (t) t.tag = 'Новое имя';
localStorage.setItem('mdxc:roses:tags_lib', JSON.stringify(tags));
```

Осторожно: если «Новое имя» уже есть в библиотеке, появятся две записи с одинаковым именем. Комбайн будет считать их по очереди — сначала найдёт первую и увеличит только её. Лучше сначала удалить дубль.

### Добавить тег вручную

```js
const tags = JSON.parse(localStorage.getItem('mdxc:roses:tags_lib') || '[]');
tags.push({ tag: 'Новый тег', count: 0 });
localStorage.setItem('mdxc:roses:tags_lib', JSON.stringify(tags));
```

Регистр сохраняется как введён — комбайн не нормализует имена.

### Авторы: счётчик, аннотация, удаление

```js
const authors = JSON.parse(localStorage.getItem('mdxc:roses:authors_lib') || '[]');
const a = authors.find(x => x.author === 'annachurasheva');
if (a) { a.count = 0; a.note = 'Анна Чурашева, автор блога'; }
localStorage.setItem('mdxc:roses:authors_lib', JSON.stringify(authors));
```

Удаление автора:

```js
const authors = JSON.parse(localStorage.getItem('mdxc:roses:authors_lib') || '[]');
localStorage.setItem('mdxc:roses:authors_lib', JSON.stringify(authors.filter(x => x.author !== 'Опечатка')));
```

Аннотацию и имя удобнее править кнопкой «Редактировать» на кнопке автора — там есть проверки: пустое имя, два пробела подряд и имя, которое уже занято, не пройдут.

---

## 4. Полная очистка библиотек

```js
localStorage.removeItem('mdxc:roses:tags_lib');
localStorage.removeItem('mdxc:roses:authors_lib');
```

Затем `Ctrl+R`. Кнопки исчезнут, счётчики начнутся с нуля при следующем скачивании.

Кнопка «Очистить память» в интерфейсе библиотеки **не** очищает — она сбрасывает только память полей.

---

## 5. Резервная копия и восстановление

Снять копию обеих библиотек в буфер обмена (функция `copy` есть только в консоли DevTools):

```js
copy(JSON.stringify({
  tags: JSON.parse(localStorage.getItem('mdxc:roses:tags_lib') || '[]'),
  authors: JSON.parse(localStorage.getItem('mdxc:roses:authors_lib') || '[]')
}, null, 2))
```

Вставить из буфера в текстовый файл и сохранить — это и есть копия.

Восстановить (вставить JSON вместо многоточия):

```js
const backup = { "tags": [], "authors": [] };   // <- сюда содержимое копии
localStorage.setItem('mdxc:roses:tags_lib', JSON.stringify(backup.tags || []));
localStorage.setItem('mdxc:roses:authors_lib', JSON.stringify(backup.authors || []));
```

---

## 6. Правила, чтобы ничего не сломать

1. **Правку делать только при открытом комбайне этой ветки** — иначе правится чужой профиль или чужое пространство имён.
2. **После правки — `Ctrl+R`**, иначе интерфейс покажет старое.
3. **Не трогать ключи `mdxc:` без `roses`** — это память комбайна `main`.
4. **`mdxc:roses:used_abbrlinks`** — список использованных abbrlink. Если удалить значение оттуда, комбайн разрешит снова использовать этот abbrlink; сборка Astro упадёт на дубле. Чистить только осознанно.
5. **Битый JSON** — комбайн не падает: `readLib` вернёт пустой массив, библиотека покажется пустой, но данные останутся в ключе. Лечится правкой строки вручную или восстановлением из копии (раздел 5).
6. **Значение поля не сохраняется автоматически в библиотеку.** В библиотеку тег или автор попадает только при «Скачать .md».

---

---

## 7. Тестирование трёх вариантов (сравнительный прогон)

Одновременно тестируются три ветки: `qwen-coder-roses` (AI-SC), `qwen-coder-roses-v2` (эта) и `qwen-coder-roses-v2-1`. Все три используют пространство имён `mdxc:roses:`.

1. **Одно пространство на троих.** В одном профиле Edge библиотеки, память полей и `used_abbrlinks` общие. Для честного сравнения — либо отдельный профиль Edge на вариант, либо обязательное копирование библиотек (раздел 5) до и после каждой сессии.
2. **Определение варианта.** По заголовку страницы — в нём указана ветка (`qwen-coder-roses`, `qwen-coder-roses-v2`, `qwen-coder-roses-v2-1`). Перед прогоном убедиться, что маркер есть во всех трёх ветках.
3. **Кэш.** После переключения ветки открывать комбайн через Ctrl+F5 — Edge кэширует `file://`.
4. **Отсутствие фичи — не баг.** Индикация «Сохранено» есть только в 1.2.1; её отсутствие в других вариантах — ожидаемо.
5. **Порядок теста фиксировать** и не менять между прогонами: один и тот же контент, одинаковая последовательность действий, заметки по каждому варианту отдельно.

---


## 8. Нужна ли установка софта

**Нет.** Все операции выше выполняются в консоли Edge. Node, sqlite3, python и прочее для правки ключей библиотек не требуются.

### Про пример `C:\_temp\sqlite3`

`sqlite3` — консольная утилита для файлов SQLite. Для ключей библиотек она **не подходит и не нужна**: Chromium (и Edge) хранит `localStorage` не в SQLite, а в LevelDB — файлы лежат в папке профиля:

```
C:\Users\An\serv6675\Edge_test_mdx-combine\Default\Local Storage\leveldb\
```

Файлы там бинарные (`.log`, `.ldb`), `sqlite3` их не откроет. Поэтому путь `C:\_temp\sqlite3` в этой задаче не используется.

Установка и пример нужны для других данных профиля, которые действительно лежат в SQLite: `Default\History`, `Default\Cookies`, `Default\Web Data`, `Default\Bookmarks` (последний — JSON). Пример на случай, если понадобится посмотреть историю того же профиля:

```powershell
# 1. Edge должен быть закрыт, иначе файл заблокирован
# 2. Копируем базу, оригинал не трогаем
Copy-Item "C:\Users\An\serv6675\Edge_test_mdx-combine\Default\History" "C:\_temp\History.copy"

# 3. Читаем копию утилитой из C:\_temp\sqlite3
C:\_temp\sqlite3\sqlite3.exe "C:\_temp\History.copy" "select url, title from urls order by last_visit_time desc limit 5;"
```

Где взять `sqlite3.exe`: на странице загрузок SQLite (раздел Precompiled Binaries for Windows) — архив `sqlite-tools-win-x64-*.zip`, распаковать в `C:\_temp\sqlite3`, получить `C:\_temp\sqlite3\sqlite3.exe`. Установщик не нужен, это один файл.

Если понадобится снять копию самого `localStorage` — тоже без sqlite3: закрыть Edge и скопировать папку `Default\Local Storage` целиком.

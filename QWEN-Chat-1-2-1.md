Принято по терминологии: комбайн **создаёт** продукт, браузер его **сохраняет**. Ниже — готовый файл с индикацией маршрута на кнопке и отметкой «Сохранено», плюс правка запуска, чтобы маршрут через порт шёл в `posts/` без диалога.

**`src/mdx-combine.html`** — целиком (build 1.2.1):

```html
<!DOCTYPE html>
<html lang="ru">
<head>
  <!-- build: 1.2.1 -->
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>MDX-комбайн · розы - ветка qwen-coder-roses</title>
  <style>
    :root { --primary: #2c3e50; --success: #27ae60; --error: #c0392b; --bg: #f4f6f8; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background: var(--bg); padding: 2rem; }
    .container { max-width: 1000px; margin: 0 auto; background: white; padding: 2rem; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
    h1 { display: inline; margin-right: 0.75rem; }
    .build-badge { display: inline-block; vertical-align: middle; background: #eaf2f8; color: var(--primary); border: 1px solid #d4e6f1; border-radius: 4px; padding: 0.15rem 0.5rem; font-size: 0.85rem; font-weight: 600; }
    .card { background: #f9f9f9; padding: 1rem; border-radius: 6px; border: 1px solid #eee; }
    label { display: block; margin-bottom: 0.5rem; font-weight: 600; color: #333; }
    input, textarea, select { width: 100%; padding: 0.75rem; border: 1px solid #ddd; border-radius: 4px; box-sizing: border-box; transition: border 0.2s; font-family: inherit; }
    input:focus, textarea:focus, select:focus { outline: none; border-color: var(--primary); }
    input.valid, textarea.valid { border-color: var(--success); }
    input.invalid, textarea.invalid { border-color: var(--error); background-color: #fdf2f2; }
    input[readonly] { background: #eef0f2; color: #444; cursor: default; }
    .error-msg { color: var(--error); font-size: 0.85rem; margin-top: 0.25rem; display: none; }
    .error-msg.visible { display: block; }
    small { display: block; color: #666; margin-top: 0.25rem; }
    .actions { margin-top: 2rem; display: flex; gap: 1rem; flex-wrap: wrap; align-items: center; }
    button { padding: 0.8rem 1.5rem; border: none; border-radius: 4px; cursor: pointer; font-weight: 600; color: white; transition: opacity 0.2s; }
    button:disabled { opacity: 0.5; cursor: not-allowed; background: #ccc; }
    .btn-gen { background: var(--primary); }
    .btn-dl { background: var(--success); }
    .btn-reset { background: #95a5a6; }
    .preview-area { margin-top: 2rem; }
    pre { background: #1e1e1e; color: #fff; padding: 1.5rem; border-radius: 6px; overflow-x: auto; font-size: 0.9rem; white-space: pre-wrap; }
    .status { margin-top: 1rem; padding: 0.5rem; border-radius: 4px; display: none; }
    .status.success { background: #d4edda; color: #155724; display: block; }
    .status.error { background: #f8d7da; color: #721c24; display: block; }
    .hint { background: #e8f6f3; border-left: 4px solid #16a085; padding: 0.75rem 1rem; border-radius: 4px; font-size: 0.9rem; margin-bottom: 1.5rem; margin-top: 1rem; }
    .cols { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; align-items: start; }
    .col { display: flex; flex-direction: column; gap: 1rem; }
    .flags-card { margin-top: 1.5rem; }
    .flags-row { display: flex; gap: 1rem; }
    .flags-row > div { flex: 1; }
    .lib-wrap { position: relative; }
    .lib-list { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-top: 0.6rem; max-height: 340px; overflow-y: auto; padding-right: 4px; }
    .lib-list::-webkit-scrollbar { width: 8px; }
    .lib-list::-webkit-scrollbar-track { background: #eef0f2; border-radius: 4px; }
    .lib-list::-webkit-scrollbar-thumb { background: #b9c4cf; border-radius: 4px; }
    .lib-list::-webkit-scrollbar-thumb:hover { background: var(--primary); }
    .lib-btn { display: inline-flex; align-items: stretch; border: 1px solid #d4e6f1; border-radius: 4px; overflow: hidden; background: #eaf2f8; }
    .lib-main { display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.35rem 0.55rem; background: transparent; color: var(--primary); font-weight: 600; font-size: 0.85rem; border-radius: 0; }
    .lib-main:hover:not(:disabled) { background: #d4e6f1; }
    .lib-main:disabled { opacity: 0.45; cursor: not-allowed; background: transparent; color: var(--primary); }
    .lib-count { background: var(--primary); color: #fff; border-radius: 3px; font-size: 0.7rem; padding: 0 0.3rem; min-width: 1.1rem; text-align: center; }
    .lib-del, .lib-edit { padding: 0.35rem 0.45rem; background: transparent; color: #7f8c8d; font-size: 0.8rem; border-radius: 0; border-left: 1px solid #d4e6f1; }
    .lib-del:hover { background: var(--error); color: #fff; }
    .lib-edit:hover { background: var(--primary); color: #fff; }
    .lib-more { margin-top: 0.5rem; padding: 0.35rem 0.7rem; background: #95a5a6; font-size: 0.8rem; }
    .lib-empty { color: #95a5a6; font-size: 0.8rem; margin-top: 0.5rem; }
    .suggest { position: absolute; left: 0; right: 0; top: 100%; z-index: 30; background: #fff; border: 1px solid #d4e6f1; border-radius: 4px; box-shadow: 0 4px 10px rgba(0,0,0,0.12); max-height: 200px; overflow-y: auto; display: none; }
    .suggest.open { display: block; }
    .suggest div { padding: 0.4rem 0.6rem; cursor: pointer; font-size: 0.85rem; }
    .suggest div:hover { background: #eaf2f8; }
    .note-popup { position: fixed; z-index: 60; max-width: 260px; background: var(--primary); color: #fff; padding: 0.5rem 0.7rem; border-radius: 4px; font-size: 0.8rem; line-height: 1.35; box-shadow: 0 4px 12px rgba(0,0,0,0.25); pointer-events: none; display: none; white-space: pre-wrap; }
    .author-edit { display: none; margin-top: 1rem; border: 1px solid #d4e6f1; background: #f4f9fc; border-radius: 6px; padding: 1rem; }
    .author-edit.open { display: block; }
    .author-edit .warn { color: var(--error); font-size: 0.8rem; margin: 0.4rem 0; }
    .author-edit .row { display: flex; gap: 0.6rem; margin-top: 0.6rem; }
    .route-badge { display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.4rem 0.7rem; border-radius: 14px; font-size: 0.8rem; font-weight: 600; border: 1px solid #d4e6f1; background: #eef0f2; color: #5d6d7e; }
    .route-badge .dot { width: 8px; height: 8px; border-radius: 50%; background: #95a5a6; }
    .route-badge.port-open { background: #d4edda; border-color: #a9dfbf; color: #155724; }
    .route-badge.port-open .dot { background: var(--success); }
    .route-badge.saved-flash { animation: savedPulse 0.9s ease; }
    @keyframes savedPulse { 0% { box-shadow: 0 0 0 0 rgba(39,174,96,0.5); } 100% { box-shadow: 0 0 0 12px rgba(39,174,96,0); } }
    @media (max-width: 900px) { .cols { grid-template-columns: 1fr; } .flags-row { flex-direction: column; } }
  </style>
</head>
<body>

<div class="container">
  <h1>MDX-комбайн · розы - ветка qwen-coder-roses</h1><span class="build-badge" id="buildStamp">build: 1.2.1</span>
  <p>Генератор постов для Astro/Retypeset: frontmatter по ТЗ + конвертация HTML в Markdown. Защита от пустых полей, память повторяющихся полей.</p>

  <div class="hint">
    <strong>description намеренно отсутствует</strong> — его формирует тема из <code>toc</code>.<br />
    <code>published</code> пишется как <code>YYYY-MM-DD</code> (без времени и Z — иначе сборка падает).<br />
    <code>abbrlink</code> оставите пустым — ключ <code>abbrlink:</code> в файл не попадёт; имя файла всегда = slug заголовка.<br />
    Теги и авторы хранятся в localStorage браузера — ключи <code>mdxc:roses:tags_lib</code> и <code>mdxc:roses:authors_lib</code>; чистка — по отдельной инструкции.
  </div>

  <div class="cols">
    <div class="col">
      <div class="card">
        <label for="title">Заголовок (title) *</label>
        <input type="text" id="title" placeholder="Исторические розы в Крыму" />
        <div class="error-msg" id="errTitle">Заголовок обязателен</div>
      </div>
      <div class="card">
        <label for="published">Дата публикации (из источника) *</label>
        <input type="date" id="published" />
        <small>Дата оригинального поста на архивном источнике — вручную</small>
        <div class="error-msg" id="errPublished">Нужна дата в формате YYYY-MM-DD</div>
      </div>
      <div class="card">
        <label for="pin">Pin</label>
        <input type="number" id="pin" value="0" min="0" />
      </div>
      <div class="card">
        <label for="abbrlink">Abbrlink (только ручной ввод)</label>
        <input type="text" id="abbrlink" placeholder="можно оставить пустым" />
        <small>Только строчные a-z, цифры и дефис. Пусто — ключ abbrlink: не выводится.</small>
        <div class="error-msg" id="errAbbrlink">Нужен валидный и уникальный slug: строчные a-z, 0-9, дефис; без заглавных и подчёркиваний. Уже использованный abbrlink не принимается</div>
      </div>
    </div>

    <div class="col">
      <div class="card">
        <label for="tags">Теги для Roses-crimea</label>
        <div class="lib-wrap">
          <input type="text" id="tags" placeholder="R.Centifolia, roses-crimea.ru" autocomplete="off" />
          <div class="suggest" id="tagsSuggest"></div>
        </div>
        <small>Через запятую. Регистр сохраняется. Два пробела подряд недопустимы.</small>
        <div class="error-msg" id="errTags">Два пробела подряд внутри тега недопустимы</div>
        <div class="lib-list" id="tagsLibList"></div>
        <button type="button" id="tagsLibMore" class="lib-more" style="display:none">Показать ещё</button>
      </div>
    </div>

    <div class="col">
      <div class="card">
        <label for="authors">Авторы для Roses-crimea</label>
        <div class="lib-wrap">
          <input type="text" id="authors" value="wikipedia" placeholder="wikipedia — по умолчанию; можно заменить или удалить" autocomplete="off" />
          <div class="suggest" id="authorsSuggest"></div>
        </div>
        <small>По умолчанию подставляется wikipedia. Если поле оставить пустым — при генерации снова станет wikipedia (защита от пустого authorIds).</small>
        <div class="error-msg" id="errAuthors">Два пробела подряд внутри имени автора недопустимы</div>
        <div class="lib-list" id="authorsLibList"></div>
        <button type="button" id="authorsLibMore" class="lib-more" style="display:none">Показать ещё</button>
      </div>
    </div>
  </div>

  <div class="card flags-card">
    <div class="flags-row">
      <div>
        <label for="draft">Draft (черновик)</label>
        <select id="draft"><option value="false">false</option><option value="true">true</option></select>
      </div>
      <div>
        <label for="toc">TOC</label>
        <select id="toc">
          <option value="true">true</option>
          <option value="false">false</option>
        </select>
      </div>
      <div>
        <label for="lang">Lang</label>
        <select id="lang"><option value="ru">ru</option><option value="en">en</option><option value="es">es</option></select>
      </div>
    </div>
  </div>

  <div class="card" style="margin-top:1.5rem">
    <label for="content">Контент (HTML или готовый Markdown) *</label>
    <textarea id="content" rows="12" placeholder="Скопируйте кусок страницы (Ctrl+C) и вставьте сюда — браузер передаст HTML с форматированием. Готовый Markdown остаётся как есть."></textarea>
    <div class="error-msg" id="errContent">Контент обязателен</div>
  </div>

  <div class="card" style="margin-top:1.5rem">
    <label for="filename">Имя файла (без расширения)</label>
    <input type="text" id="filename" placeholder="заполняется автоматически" readonly />
    <small>Имя файла всегда = slug заголовка: &lt;slug&gt;.md. abbrlink в имени файла не участвует</small>
  </div>

  <div class="author-edit" id="authorEditPanel">
    <label for="authorEditName">Имя автора</label>
    <input type="text" id="authorEditName" />
    <div class="warn">Имя автора входит в опубликованные статьи. Переименование повлияет только на будущие посты.</div>
    <label for="authorEditNote">Аннотация</label>
    <textarea id="authorEditNote" rows="3" placeholder="Что это за автор: персона или организация"></textarea>
    <div class="error-msg" id="authorEditErr"></div>
    <div class="row">
      <button type="button" id="authorEditSave" class="btn-gen">Сохранить</button>
      <button type="button" id="authorEditCancel" class="btn-reset">Отмена</button>
    </div>
  </div>
  <div class="note-popup" id="notePopup"></div>

  <div class="actions">
    <button id="btnGen" class="btn-gen" disabled>Создать .md</button>
    <button id="btnDl" class="btn-dl" disabled>Скачать .md</button>
    <span id="routeBadge" class="route-badge"><span class="dot"></span><span id="routeText">маршрут: проверка…</span></span>
    <button id="btnCopy" class="btn-dl" disabled>Копировать в буфер</button>
    <button id="btnReset" class="btn-reset">Очистить память</button>
  </div>

  <div id="status" class="status"></div>

  <div class="preview-area">
    <h3>Preview — побайтово то, что уйдёт в файл</h3>
    <pre id="preview">Заполните поля и нажмите «Создать .md»</pre>
  </div>
</div>

<script>
  // ============ 1. УТИЛИТЫ ============
  const RU_MAP = {'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'yo','ж':'zh','з':'z','и':'i','й':'y','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'h','ц':'ts','ч':'ch','ш':'sh','щ':'sch','ъ':'','ы':'y','ь':'','э':'e','ю':'yu','я':'ya'};

  function transliterate(str) {
    return String(str).toLowerCase().split('').map(c => RU_MAP[c] !== undefined ? RU_MAP[c] : c).join('');
  }

  function slugify(text) {
    const slug = transliterate(text)
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]+/g, '')
      .replace(/-{2,}/g, '-')
      .replace(/^-+/, '')
      .replace(/-+$/, '');
    return slug || 'post';
  }

  const ABBRLINK_RE = /^[a-z0-9-]+$/;

  // ============ ПРОСТРАНСТВО ИМЁН ПАМЯТИ ============
  const STORAGE_NS = 'mdxc:roses:';
  const USED_KEY = STORAGE_NS + 'used_abbrlinks';

  function getUsedAbbrlinks() {
    try { return JSON.parse(localStorage.getItem(USED_KEY)) || []; } catch (e) { return []; }
  }

  function markAbbrlinkUsed(abbr) {
    const used = getUsedAbbrlinks();
    if (!used.includes(abbr)) {
      used.push(abbr);
      try { localStorage.setItem(USED_KEY, JSON.stringify(used)); } catch (e) {}
    }
  }

  const PUBLISHED_RE = /^\d{4}-\d{2}-\d{2}$/;

  function showError(errId, on) {
    const el = document.getElementById(errId);
    if (on) el.classList.add('visible');
    else el.classList.remove('visible');
  }

  function validateField(input, isValidFn, errId) {
    const val = input.value.trim();
    const ok = isValidFn(val);
    if (!ok) {
      input.classList.add('invalid');
      input.classList.remove('valid');
    } else {
      input.classList.remove('invalid');
      input.classList.add('valid');
    }
    showError(errId, !ok);
    return ok;
  }

  function setStatus(kind, text) {
    const el = document.getElementById('status');
    el.className = 'status ' + kind;
    el.textContent = text;
  }

  // ============ 2. ЭЛЕМЕНТЫ ============
  const titleEl = document.getElementById('title');
  const abbrEl = document.getElementById('abbrlink');
  const publishedEl = document.getElementById('published');
  const authorsEl = document.getElementById('authors');
  const tagsEl = document.getElementById('tags');
  const pinEl = document.getElementById('pin');
  const draftEl = document.getElementById('draft');
  const tocEl = document.getElementById('toc');
  const langEl = document.getElementById('lang');
  const contentEl = document.getElementById('content');
  const filenameEl = document.getElementById('filename');
  const btnGen = document.getElementById('btnGen');
  const btnDl = document.getElementById('btnDl');
  const btnCopy = document.getElementById('btnCopy');
  const btnReset = document.getElementById('btnReset');
  const routeBadgeEl = document.getElementById('routeBadge');
  const routeTextEl = document.getElementById('routeText');

  // ============ 3. ПАМЯТЬ ПОСЛЕДНЕГО ЗАПОЛНЕНИЯ ============
  const PERSIST = ['authors', 'tags', 'pin', 'draft', 'toc', 'lang', 'abbrlink'];

  function saveField(id) {
    try { localStorage.setItem(STORAGE_NS + id, document.getElementById(id).value); } catch (e) {}
  }

  function restoreFields() {
    PERSIST.forEach(id => {
      const el = document.getElementById(id);
      let saved = null;
      try { saved = localStorage.getItem(STORAGE_NS + id); } catch (e) {}
      if (saved !== null && saved !== '') el.value = saved;
      el.addEventListener('change', () => saveField(id));
    });
  }

  btnReset.addEventListener('click', () => {
    PERSIST.forEach(id => { try { localStorage.removeItem(STORAGE_NS + id); } catch (e) {} });
    authorsEl.value = 'wikipedia';
    tagsEl.value = '';
    pinEl.value = '0';
    draftEl.value = 'false';
    tocEl.value = 'true';
    langEl.value = 'ru';
    abbrEl.value = '';
    renderLib('tags');
    renderLib('authors');
    hideSuggest('tags');
    hideSuggest('authors');
    setStatus('success', 'Память очищена — поля по умолчанию (автор: wikipedia).');
  });

  // ============ 4. КОНВЕРТЕР HTML -> MARKDOWN ============
  function hasHtmlTags(text) {
    return /<[a-zA-Z][^>]*>/.test(text);
  }

  function inlineToMarkdown(el, marker) {
    const raw = el.textContent;
    const lead = raw.match(/^\s*/)[0];
    const trail = raw.match(/\s*$/)[0];
    const core = raw.slice(lead.length, raw.length - trail.length);
    if (!core) return raw;
    const punct = core.match(/^[,;:.!?…]+/);
    if (punct) {
      const rest = core.slice(punct[0].length).trim();
      if (rest) return lead + punct[0] + marker + rest + marker + trail;
    }
    return lead + marker + core + marker + trail;
  }

  function normalizePunctuation(text) {
    return text.replace(/[ \t]+([,;:.!?…])/g, '$1');
  }

  function inlineCode(el) {
    const raw = el.textContent;
    const lead = raw.match(/^\s*/)[0];
    const trail = raw.match(/\s*$/)[0];
    const core = raw.slice(lead.length, raw.length - trail.length);
    if (!core) return raw;
    return lead + '`' + core + '`' + trail;
  }

  function htmlToMarkdown(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('script, style, meta, link').forEach(el => el.remove());

    doc.querySelectorAll('pre').forEach(pre => {
      const code = pre.querySelector('code');
      const content = (code ? code.textContent : pre.textContent).trim();
      pre.outerHTML = '\n\n```\n' + content + '\n```\n';
    });

    doc.querySelectorAll('code').forEach(el => {
      if (el.parentElement && el.parentElement.tagName === 'PRE') return;
      el.outerHTML = inlineCode(el);
    });

    doc.querySelectorAll('b, strong').forEach(el => { el.outerHTML = inlineToMarkdown(el, '**'); });
    doc.querySelectorAll('i, em').forEach(el => { el.outerHTML = inlineToMarkdown(el, '*'); });

    doc.querySelectorAll('img').forEach(img => {
      const src = img.getAttribute('src') || '';
      const alt = (img.getAttribute('alt') || 'Изображение').replace(/[[\]]/g, '');
      const finalSrc = /^https?:\/\//.test(src) ? src : '/assets/' + src.replace(/^\/+/, '');
      img.outerHTML = '![' + alt + '](' + finalSrc + ')';
    });

    doc.querySelectorAll('a').forEach(a => {
      const href = a.getAttribute('href') || '';
      const imgMd = a.innerHTML.match(/!\[[^\]]*\]\([^)]*\)/);
      if (a.querySelector('img')) {
        a.outerHTML = imgMd ? '[' + imgMd[0] + '](' + href + ')' : a.innerHTML;
        return;
      }
      const raw = a.textContent;
      const lead = raw.match(/^\s*/)[0];
      const trail = raw.match(/\s*$/)[0];
      const text = raw.slice(lead.length, raw.length - trail.length) || href;
      a.outerHTML = lead + '[' + text + '](' + href + ')' + trail;
    });

    doc.querySelectorAll('br').forEach(el => { el.outerHTML = '  \n'; });
    doc.querySelectorAll('hr').forEach(el => { el.outerHTML = '\n---\n'; });

    doc.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach(el => {
      const level = parseInt(el.tagName.substring(1), 10);
      el.outerHTML = '\n\n' + '#'.repeat(level) + ' ' + el.textContent.trim() + '\n';
    });

    doc.querySelectorAll('blockquote').forEach(el => {
      const text = el.textContent.trim().replace(/\n/g, '\n> ');
      el.outerHTML = '\n\n> ' + text + '\n';
    });

    doc.querySelectorAll('ul, ol').forEach(list => {
      const items = Array.from(list.children).filter(li => li.tagName === 'LI');
      const ordered = list.tagName === 'OL';
      let md = '\n';
      items.forEach((li, i) => {
        md += (ordered ? (i + 1) + '. ' : '- ') + li.textContent.trim() + '\n';
      });
      list.outerHTML = md;
    });

    let guard = 0;
    while (doc.querySelectorAll('div').length > 0 && guard < 50) {
      doc.querySelectorAll('div').forEach(el => {
        el.outerHTML = '\n\n' + el.innerHTML.trim() + '\n\n';
      });
      guard++;
    }

    doc.querySelectorAll('p').forEach(el => {
      el.outerHTML = '\n\n' + el.innerHTML.trim() + '\n';
    });

    return normalizePunctuation(doc.body.textContent.replace(/\n{3,}/g, '\n\n')).trim();
  }

  // ============ 5. СБОР ДАННЫХ ============
  function getTemplateData() {
    const title = titleEl.value.trim();
    const abbrRaw = abbrEl.value.trim();
    const abbrValid = ABBRLINK_RE.test(abbrRaw);
    const slug = slugify(title);
    const authors = authorsEl.value.trim() || 'wikipedia';
    const tagsRaw = tagsEl.value.trim();
    const draft = draftEl.value === 'true';
    const pin = parseInt(pinEl.value, 10) || 0;
    const toc = tocEl.value;
    const lang = langEl.value || 'ru';
    let body = contentEl.value.trim();

    if (!title) throw new Error('Заголовок обязателен');
    if (!body) throw new Error('Контент обязателен');
    if (abbrRaw && !abbrValid) throw new Error('Abbrlink невалиден: только строчные a-z, 0-9, дефис');
    if (abbrValid && getUsedAbbrlinks().includes(abbrRaw))
      throw new Error('Этот abbrlink уже использован, нужен уникальный');

    let converted = false;
    if (hasHtmlTags(body)) {
      body = htmlToMarkdown(body);
      converted = true;
    }

    const tags = tagsRaw ? tagsRaw.split(',').map(t => t.trim()).filter(Boolean) : [];
    const published = publishedEl.value.trim();
    if (!PUBLISHED_RE.test(published)) throw new Error('Укажите дату публикации в формате YYYY-MM-DD');
    const now = new Date().toISOString().split('T')[0];
    const filename = slug;

    return { title, abbrRaw, abbrValid, slug, authors, tags, draft, pin, toc, lang, body, published, now, converted, filename };
  }

  // ============ 6. FRONTMATTER ============
  function generateMarkdown(data) {
    const fmLines = [
      '---',
      'title: ' + data.title,
    ];
    if (data.abbrValid) fmLines.push('abbrlink: ' + data.abbrRaw);
    fmLines.push(
      'published: ' + data.published,
      'updated: ' + data.now,
      'tags:'
    );
    if (data.tags.length) {
      data.tags.forEach(t => fmLines.push('  - ' + t));
    }
    fmLines.push(
      'draft: ' + data.draft,
      'pin: ' + data.pin,
      'toc: ' + data.toc,
      "lang: '" + data.lang + "'",
      'authorIds:'
    );
    if (data.authors) {
      data.authors.split(',').map(a => a.trim()).filter(Boolean).forEach(a => fmLines.push('  - ' + a));
    }
    fmLines.push('---');
    return fmLines.join('\n') + '\n\n' + data.body;
  }

  // ============ 7. ВАЛИДАЦИЯ И КНОПКИ ============
  function updateFilenamePreview() {
    const title = titleEl.value.trim();
    filenameEl.value = title ? slugify(title) : '';
  }

  function isAbbrOk(v) {
    if (v.length === 0) return true;
    if (!ABBRLINK_RE.test(v)) return false;
    return !getUsedAbbrlinks().includes(v);
  }

  function checkFormValidity() {
    const titleOk = titleEl.value.trim().length > 0;
    const abbrOk = isAbbrOk(abbrEl.value.trim());
    const publishedOk = PUBLISHED_RE.test(publishedEl.value.trim());
    const contentOk = contentEl.value.trim().length > 0;
    const tagsOk = noDoubleSpace(tagsEl.value);
    const authorsOk = noDoubleSpace(authorsEl.value);
    btnGen.disabled = !(titleOk && abbrOk && publishedOk && contentOk && tagsOk && authorsOk);
  }

  function invalidateResult() {
    btnDl.disabled = true;
    btnCopy.disabled = true;
    const st = document.getElementById('status');
    st.className = 'status';
    st.textContent = '';
  }

  function refreshAll() {
    validateField(titleEl, v => v.length > 0, 'errTitle');
    validateField(abbrEl, v => isAbbrOk(v), 'errAbbrlink');
    validateField(publishedEl, v => PUBLISHED_RE.test(v), 'errPublished');
    validateField(contentEl, v => v.length > 0, 'errContent');
    validateField(tagsEl, v => noDoubleSpace(v), 'errTags');
    validateField(authorsEl, v => noDoubleSpace(v), 'errAuthors');
    updateFilenamePreview();
    checkFormValidity();
  }

  [titleEl, abbrEl, contentEl].forEach(el => {
    el.addEventListener('input', () => {
      invalidateResult();
      refreshAll();
    });
  });

  publishedEl.addEventListener('input', () => {
    invalidateResult();
    refreshAll();
  });
  publishedEl.addEventListener('change', () => {
    invalidateResult();
    refreshAll();
  });

  [authorsEl, tagsEl, pinEl, draftEl, tocEl, langEl].forEach(el => {
    el.addEventListener('input', invalidateResult);
    el.addEventListener('change', invalidateResult);
  });

  contentEl.addEventListener('paste', (e) => {
    const html = e.clipboardData ? e.clipboardData.getData('text/html') : '';
    if (!html) return;
    e.preventDefault();
    const start = contentEl.selectionStart;
    const end = contentEl.selectionEnd;
    contentEl.value = contentEl.value.slice(0, start) + html + contentEl.value.slice(end);
    contentEl.selectionStart = contentEl.selectionEnd = start + html.length;
    contentEl.dispatchEvent(new Event('input'));
  });

  // ============ 8. ДЕЙСТВИЯ ============
  btnGen.addEventListener('click', () => {
    try {
      const data = getTemplateData();
      const md = generateMarkdown(data);
      const fname = data.filename + '.md';

      document.getElementById('preview').textContent = fname + '\n' + md;
      setStatus('success', 'Готово: ' + fname + ' — ' + md.length + ' символов'
        + (data.converted ? ' (HTML сконвертирован)' : ''));

      btnDl.disabled = false;
      btnCopy.disabled = false;

      if (data.abbrValid) markAbbrlinkUsed(data.abbrRaw);

      btnDl.onclick = () => {
        accrueCounters();
        const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fname;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        // Индикация «Сохранено»: продукт создан комбайном и отправлен на сохранение.
        const route = portOpen ? 'маршрут: порт 9230 → posts' : 'маршрут: сохранение браузера';
        setStatus('success', 'Сохранено ✓ ' + fname + ' · ' + route);
        routeBadgeEl.classList.remove('saved-flash');
        void routeBadgeEl.offsetWidth;
        routeBadgeEl.classList.add('saved-flash');
      };

      btnCopy.onclick = () => {
        const done = () => setStatus('success', 'Скопировано в буфер обмена.');
        const fallback = () => {
          try {
            const range = document.createRange();
            range.selectNodeContents(document.getElementById('preview'));
            const sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(range);
            const okExec = document.execCommand('copy');
            sel.removeAllRanges();
            setStatus(okExec ? 'success' : 'error', okExec ? 'Скопировано в буфер обмена.' : 'Не удалось скопировать — выделите текст в Preview вручную.');
          } catch (e) {
            setStatus('error', 'Не удалось скопировать — выделите текст в Preview вручную.');
          }
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(md).then(done).catch(fallback);
        } else {
          fallback();
        }
      };
    } catch (e) {
      setStatus('error', 'Ошибка: ' + e.message);
    }
  });

  // ============ БИБЛИОТЕКИ ТЕГОВ И АВТОРОВ ============
  const TAGS_LIB_KEY = STORAGE_NS + 'tags_lib';
  const AUTHORS_LIB_KEY = STORAGE_NS + 'authors_lib';
  const LIB_VISIBLE = 30;
  const libExpanded = { tags: false, authors: false };
  let editingAuthor = null;
  let noteTimer = null;

  const tagsSuggestEl = document.getElementById('tagsSuggest');
  const authorsSuggestEl = document.getElementById('authorsSuggest');
  const tagsLibListEl = document.getElementById('tagsLibList');
  const authorsLibListEl = document.getElementById('authorsLibList');
  const tagsLibMoreEl = document.getElementById('tagsLibMore');
  const authorsLibMoreEl = document.getElementById('authorsLibMore');
  const authorEditPanelEl = document.getElementById('authorEditPanel');
  const authorEditNameEl = document.getElementById('authorEditName');
  const authorEditNoteEl = document.getElementById('authorEditNote');
  const authorEditErrEl = document.getElementById('authorEditErr');
  const notePopupEl = document.getElementById('notePopup');

  function loadLib(key) {
    try {
      const arr = JSON.parse(localStorage.getItem(key));
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function saveLib(key, arr) {
    try { localStorage.setItem(key, JSON.stringify(arr)); } catch (e) {}
  }
  function tokensOf(value) {
    return String(value).split(',').map(t => t.trim()).filter(Boolean);
  }
  function uniqueTokens(value) {
    const seen = [];
    tokensOf(value).forEach(t => { if (seen.indexOf(t) < 0) seen.push(t); });
    return seen;
  }
  function noDoubleSpace(value) {
    return tokensOf(value).every(t => !/ {2,}/.test(t));
  }
  function libKind(kind) {
    return kind === 'tags'
      ? { key: TAGS_LIB_KEY, field: 'tag', input: tagsEl, list: tagsLibListEl, more: tagsLibMoreEl, suggest: tagsSuggestEl }
      : { key: AUTHORS_LIB_KEY, field: 'author', input: authorsEl, list: authorsLibListEl, more: authorsLibMoreEl, suggest: authorsSuggestEl };
  }
  function sortedLib(kind) {
    const cfg = libKind(kind);
    const arr = loadLib(cfg.key).slice();
    arr.sort((a, b) => (b.count - a.count) || String(a[cfg.field]).localeCompare(String(b[cfg.field]), 'ru'));
    return arr;
  }
  function insertToken(input, name) {
    if (uniqueTokens(input.value).indexOf(name) >= 0) return;
    const cur = input.value.replace(/\s+$/, '').replace(/,\s*$/, '');
    input.value = cur ? cur + ', ' + name : name;
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('change'));
  }
  function renderLib(kind) {
    const cfg = libKind(kind);
    const arr = sortedLib(kind);
    const inField = uniqueTokens(cfg.input.value);
    cfg.list.textContent = '';
    const expanded = libExpanded[kind];
    const shown = expanded ? arr : arr.slice(0, LIB_VISIBLE);
    shown.forEach(rec => {
      const name = rec[cfg.field];
      const wrap = document.createElement('div');
      wrap.className = 'lib-btn';
      const main = document.createElement('button');
      main.type = 'button';
      main.className = 'lib-main';
      const nm = document.createElement('span');
      nm.className = 'lib-name';
      nm.textContent = name;
      const ct = document.createElement('span');
      ct.className = 'lib-count';
      ct.textContent = String(rec.count);
      main.appendChild(nm);
      main.appendChild(ct);
      if (inField.indexOf(name) >= 0) main.disabled = true;
      main.addEventListener('click', () => insertToken(cfg.input, name));
      wrap.appendChild(main);
      if (kind === 'authors') {
        main.addEventListener('mouseenter', () => showNote(rec, main));
        main.addEventListener('mouseleave', hideNote);
        const ed = document.createElement('button');
        ed.type = 'button';
        ed.className = 'lib-edit';
        ed.title = 'Редактировать';
        ed.textContent = '✎';
        ed.addEventListener('click', () => openAuthorEdit(name));
        wrap.appendChild(ed);
      }
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'lib-del';
      del.title = 'Удалить из библиотеки';
      del.textContent = '×';
      del.addEventListener('click', () => removeLibRec(kind, name));
      wrap.appendChild(del);
      cfg.list.appendChild(wrap);
    });
    if (arr.length === 0) {
      const em = document.createElement('div');
      em.className = 'lib-empty';
      em.textContent = 'Библиотека пуста — записи появятся после «Скачать .md».';
      cfg.list.appendChild(em);
    }
    const rest = arr.length - LIB_VISIBLE;
    if (rest > 0) {
      cfg.more.style.display = '';
      cfg.more.textContent = expanded ? 'Скрыть' : 'Показать ещё ' + rest;
    } else {
      cfg.more.style.display = 'none';
    }
  }
  function removeLibRec(kind, name) {
    if (!confirm('Удалить «' + name + '» из библиотеки? Счётчик использования будет потерян.')) return;
    const cfg = libKind(kind);
    const arr = loadLib(cfg.key).filter(r => r[cfg.field] !== name);
    saveLib(cfg.key, arr);
    renderLib(kind);
  }
  function accrueCounters() {
    const tLib = loadLib(TAGS_LIB_KEY);
    uniqueTokens(tagsEl.value).forEach(t => {
      const rec = tLib.find(r => r.tag === t);
      if (rec) rec.count++; else tLib.push({ tag: t, count: 1 });
    });
    saveLib(TAGS_LIB_KEY, tLib);
    const aRaw = authorsEl.value.trim();
    if (aRaw) {
      const aLib = loadLib(AUTHORS_LIB_KEY);
      uniqueTokens(authorsEl.value).forEach(a => {
        const rec = aLib.find(r => r.author === a);
        if (rec) rec.count++; else aLib.push({ author: a, count: 1, note: '' });
      });
      saveLib(AUTHORS_LIB_KEY, aLib);
    }
    renderLib('tags');
    renderLib('authors');
  }
  function currentToken(value) {
    const idx = value.lastIndexOf(',');
    return (idx >= 0 ? value.slice(idx + 1) : value).trim();
  }
  function updateSuggest(kind) {
    const cfg = libKind(kind);
    const tok = currentToken(cfg.input.value);
    cfg.suggest.textContent = '';
    cfg.suggest.classList.remove('open');
    if (!tok) return;
    const matches = loadLib(cfg.key).filter(r => {
      const n = r[cfg.field];
      return n.indexOf(tok) >= 0 && n !== tok;
    }).slice(0, 8);
    if (!matches.length) return;
    matches.forEach(r => {
      const n = r[cfg.field];
      const row = document.createElement('div');
      row.textContent = n;
      row.addEventListener('mousedown', (e) => {
        e.preventDefault();
        const val = cfg.input.value;
        const idx = val.lastIndexOf(',');
        const head = idx >= 0 ? val.slice(0, idx + 1) + ' ' : '';
        cfg.input.value = head + n;
        cfg.input.dispatchEvent(new Event('input'));
        cfg.input.dispatchEvent(new Event('change'));
        cfg.suggest.classList.remove('open');
      });
      cfg.suggest.appendChild(row);
    });
    cfg.suggest.classList.add('open');
  }
  function hideSuggest(kind) { libKind(kind).suggest.classList.remove('open'); }
  function showNote(rec, anchor) {
    if (!rec.note) return;
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => {
      const r = anchor.getBoundingClientRect();
      notePopupEl.textContent = rec.note;
      notePopupEl.style.display = 'block';
      let top = r.top - notePopupEl.offsetHeight - 8;
      if (top < 4) top = r.bottom + 8;
      notePopupEl.style.left = Math.max(4, r.left) + 'px';
      notePopupEl.style.top = top + 'px';
    }, 300);
  }
  function hideNote() {
    clearTimeout(noteTimer);
    notePopupEl.style.display = 'none';
  }
  function openAuthorEdit(name) {
    const rec = loadLib(AUTHORS_LIB_KEY).find(r => r.author === name);
    if (!rec) return;
    editingAuthor = name;
    authorEditNameEl.value = rec.author;
    authorEditNoteEl.value = rec.note || '';
    authorEditErrEl.classList.remove('visible');
    authorEditPanelEl.classList.add('open');
    authorEditNameEl.focus();
  }
  function closeAuthorEdit() {
    editingAuthor = null;
    authorEditPanelEl.classList.remove('open');
  }
  function saveAuthorEdit() {
    const newName = authorEditNameEl.value.trim();
    const newNote = authorEditNoteEl.value;
    if (!newName || !noDoubleSpace(newName)) {
      authorEditErrEl.textContent = 'Имя обязательно; два пробела подряд недопустимы.';
      authorEditErrEl.classList.add('visible');
      return;
    }
    const arr = loadLib(AUTHORS_LIB_KEY);
    if (newName !== editingAuthor && arr.some(r => r.author === newName)) {
      authorEditErrEl.textContent = 'такой автор уже есть';
      authorEditErrEl.classList.add('visible');
      return;
    }
    if (!confirm('Имя автора входит в опубликованные статьи. Переименование повлияет только на будущие посты. Сохранить?')) return;
    const rec = arr.find(r => r.author === editingAuthor);
    if (rec) { rec.author = newName; rec.note = newNote; }
    saveLib(AUTHORS_LIB_KEY, arr);
    closeAuthorEdit();
    renderLib('authors');
  }
  function initLibraries() {
    ['tags', 'authors'].forEach(kind => {
      const cfg = libKind(kind);
      cfg.input.addEventListener('input', () => { updateSuggest(kind); renderLib(kind); });
      cfg.input.addEventListener('blur', () => { setTimeout(() => hideSuggest(kind), 150); });
      cfg.more.addEventListener('click', () => { libExpanded[kind] = !libExpanded[kind]; renderLib(kind); });
      renderLib(kind);
    });
    document.getElementById('authorEditSave').addEventListener('click', saveAuthorEdit);
    document.getElementById('authorEditCancel').addEventListener('click', closeAuthorEdit);
  }

  // ============ 9. МАРШРУТ СОХРАНЕНИЯ: ИНДИКАЦИЯ ПОРТА ============
  // Комбайн создаёт продукт; сохраняет его браузер. Если открыт CDP-порт 9230
  // (запуск через Run-MDX-roses.ps1), маршрут настроен в posts/ без диалога.
  // Иначе — сохранение по настройкам браузера (папка и запрет вопроса — в настройках Edge).
  const CDP_PORT = 9230;
  let portOpen = false;

  function probePort() {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 2500);
    return fetch('http://127.0.0.1:' + CDP_PORT + '/json/version', { mode: 'no-cors', cache: 'no-store', signal: ctrl.signal })
      .then(() => true)
      .catch(() => false)
      .finally(() => clearTimeout(t));
  }

  function paintRoute() {
    if (portOpen) {
      routeBadgeEl.classList.add('port-open');
      routeTextEl.textContent = 'порт 9230 открыт · уйдёт в posts без диалога';
      btnDl.title = 'Маршрут: CDP-порт 9230 → posts/ (без вопроса «С этим именем сохранять?»).';
    } else {
      routeBadgeEl.classList.remove('port-open');
      routeTextEl.textContent = 'порт закрыт · сохранение по настройкам браузера';
      btnDl.title = 'Маршрут: сохранение средствами браузера. Папка и запрет вопроса «С этим именем сохранять?» — в настройках Edge (edge://settings/downloads).';
    }
  }

  function refreshRoute() {
    probePort().then(open => {
      portOpen = open;
      paintRoute();
    });
  }

  // ============ 10. ИНИЦИАЛИЗАЦИЯ ============
  restoreFields();
  refreshAll();
  initLibraries();
  paintRoute();
  refreshRoute();
  setInterval(refreshRoute, 5000);
  window.addEventListener('focus', refreshRoute);

  // ============ 11. САМОПРОВЕРКА МЕТКИ СБОРКИ ============
  (() => {
    const el = document.getElementById('buildStamp');
    if (!el) return;
    const shown = el.textContent.replace(/build:\s*/, '').trim();
    let built = '';
    for (const node of document.head.childNodes) {
      if (node.nodeType === 8) {
        const m = node.textContent.match(/build:\s*([\d.]+)/);
        if (m) { built = m[1]; break; }
      }
    }
    if (built && shown !== built) {
      el.parentElement.style.color = '#c0392b';
      console.warn('build stamp mismatch: shown="' + shown + '" head="' + built + '"');
    }
  })();
</script>
</body>
</html>
```

**`scripts/Run-MDX-roses.ps1`** — целиком (добавлена настройка маршрута в `posts/` без диалога после запуска):

```powershell
# Run-MDX-roses.ps1 — чистый Edge c CDP для тестов mdx-combine (ветка qwen-coder-roses)
# Профиль и порт те же, что в main: закладки, входы в аккаунты и куки общие.
# Память полей при этом раздельная — комбайн ветки пишет в localStorage с префиксом mdxc:roses:
#Requires -Version 7.0

param(
    [string]$ProfileDir = "C:\Users\An\serv6675\Edge_test_mdx-combine",
    [int]$Port = 9230,
    [string]$ProjectRoot = "C:\astro-projects\mdx-combine",
    # Куда уходит продукт при открытом порте (без диалога «С этим именем сохранять?»).
    [string]$PostsDir = "C:/astro-projects/astro-theme-retypeset/src/content/posts"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$EdgeCandidates = @(
    "${env:ProgramFiles}\Microsoft\Edge\Application\msedge.exe",
    "${env:ProgramW6432}\Microsoft\Edge\Application\msedge.exe",
    "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
)
$EdgePath = $EdgeCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $EdgePath -or -not (Test-Path $EdgePath)) {
    Write-Error "Не найден Edge ни в одном из путей:`n$($EdgeCandidates -join ', ')"; exit 1
}

if (-not (Test-Path $ProfileDir)) {
    New-Item -ItemType Directory -Path $ProfileDir -Force | Out-Null
    Write-Host "[INFO] Создан новый профиль: $ProfileDir" -ForegroundColor Yellow
}

foreach ($cache in @("Cache", "Code Cache", "GPUCache", "ShaderCache")) {
    $path = Join-Path $ProfileDir "Default\$cache"
    if (Test-Path $path) {
        Remove-Item -Recurse -Force -LiteralPath $path -ErrorAction SilentlyContinue
    }
}

$edgeArgs = @(
    "--user-data-dir=$ProfileDir",
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-component-update',
    '--start-maximized',
    '--disk-cache-size=1',
    '--media-cache-size=1',
    '--aggressive-cache-discard',
    '--disable-features=BackForwardCache',
    '--disable-session-crashed-bubble',
    "--remote-debugging-port=$Port",
    "file:///$ProjectRoot/src/mdx-combine.html"
)

Write-Host "`nЗапущен чистый профиль MDX-комбайна:"
Write-Host "- Порт CDP: localhost:$Port" -ForegroundColor Green
Write-Host "- Папка профиля: $ProfileDir" -ForegroundColor DarkGray
Start-Process -FilePath $EdgePath -ArgumentList $edgeArgs

# --- Маршрут продукта: через CDP направить загрузки в posts/ и убрать диалог ---
# Не критично: если не удастся, загрузки пойдут по настройкам профиля, комбайн работает.
try {
    $ver = $null
    for ($i = 0; $i -lt 40; $i++) {
        try { $ver = Invoke-RestMethod "http://127.0.0.1:$Port/json/version" -TimeoutSec 2; break }
        catch { Start-Sleep -Milliseconds 300 }
    }
    if ($ver -and $ver.webSocketDebuggerUrl) {
        if (-not (Test-Path $PostsDir)) { New-Item -ItemType Directory -Path $PostsDir -Force | Out-Null }
        $ws = [System.Net.WebSockets.ClientWebSocket]::new()
        $cts = [System.Threading.CancellationTokenSource]::new(6000)
        $ws.ConnectAsync([Uri]$ver.webSocketDebuggerUrl, $cts.Token).GetAwaiter().GetResult()
        $cmd = '{"id":1,"method":"Browser.setDownloadBehavior","params":{"behavior":"allow","downloadPath":"' + $PostsDir + '","eventsEnabled":true}}'
        $seg = [ArraySegment[byte]]::new([Text.Encoding]::UTF8.GetBytes($cmd))
        $ws.SendAsync($seg, [System.Net.WebSockets.WebSocketMessageType]::Text, $true, $cts.Token).GetAwaiter().GetResult()
        $buf = [byte[]]::new(4096)
        $rseg = [ArraySegment[byte]]::new($buf)
        $null = $ws.ReceiveAsync($rseg, $cts.Token).GetAwaiter().GetResult()
        $ws.CloseAsync([System.Net.WebSockets.WebSocketCloseStatus]::NormalClosure, "ok", $cts.Token).GetAwaiter().GetResult()
        Write-Host "[INFO] Маршрут продукта: $PostsDir (без диалога сохранения)" -ForegroundColor Green
    } else {
        Write-Host "[WARN] CDP не ответил — маршрут по настройкам профиля." -ForegroundColor Yellow
    }
} catch {
    Write-Host "[WARN] Не удалось настроить маршрут через CDP: $($_.Exception.Message). Загрузки пойдут по настройкам профиля." -ForegroundColor Yellow
}
```

Для маршрута «сохранение браузером» (порт закрыт, обычный двойной клик) один раз выключите в Edge вопрос о имени: `edge://settings/downloads` → «Всегда указывать место скачивания» = **выкл**, и задайте папку загрузок. Маршрут через порт настраивается скриптом запуска автоматически. Код я здесь не исполнял — проверьте первым прогоном: бейдж у кнопки должен показать маршрут, после «Скачать .md» — «Сохранено ✓».
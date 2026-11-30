// Доставка собранного поста через открытый CDP-порт Edge.
// Порт — пульт: нажимаем штатную «Скачать .md» (счётчики начисляются как при ручном
// клике), файл падает в inbox/, затем штатный promote.mjs валидирует и переносит в posts.
// Комбайн не меняется. Зависимостей нет: Node >= 22 (встроенные fetch и WebSocket).
import { spawnSync } from 'node:child_process'
import { access } from 'node:fs/promises'
import { join } from 'node:path'
import process from 'node:process'

const PORT = Number(process.env.MDX_CDP_PORT || 9230)
const ROOT = process.env.MDX_PROJECT_ROOT || 'C:/astro-projects/mdx-combine'
const INBOX = join(ROOT, 'inbox')
const TIMEOUT = 20000

const die = (s) => { console.error('ERROR: ' + s); process.exit(1) }

if (typeof WebSocket === 'undefined')
  die('Нужен Node >= 22 (встроенный WebSocket). Либо используйте ручную «Скачать» + «Доставка».')

async function getJson(p) {
  const r = await fetch('http://127.0.0.1:' + PORT + p)
  if (!r.ok) throw new Error('CDP ' + p + ': HTTP ' + r.status)
  return r.json()
}

function connect(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url)
    ws.addEventListener('open', () => resolve(ws), { once: true })
    ws.addEventListener('error', () => reject(new Error('WebSocket не подключился: ' + url)), { once: true })
  })
}

function makeClient(ws) {
  let id = 0
  const pend = new Map()
  const subs = []
  ws.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data)
    if (m.id && pend.has(m.id)) {
      const p = pend.get(m.id); pend.delete(m.id)
      m.error ? p.rej(new Error(m.error.message)) : p.res(m.result)
    } else if (m.method) {
      subs.forEach((f) => f(m))
    }
  })
  return {
    call(method, params = {}) {
      return new Promise((res, rej) => {
        const i = ++id
        pend.set(i, { res, rej })
        ws.send(JSON.stringify({ id: i, method, params }))
      })
    },
    on(f) { subs.push(f) },
    close() { ws.close() }
  }
}

async function main() {
  let tabs
  try { tabs = await getJson('/json/list') }
  catch (e) { die('CDP-порт ' + PORT + ' недоступен. Запустите Edge через Run-MDX-roses.ps1. (' + e.message + ')') }

  const tab = tabs.find((t) => t.type === 'page' && /mdx-combine\.html/.test(t.url))
  if (!tab) die('Вкладка комбайна не найдена. Откройте src/mdx-combine.html в Edge с CDP.')

  const page = makeClient(await connect(tab.webSocketDebuggerUrl))

  // Свежесть: «Скачать» активна только после «Создать» и до правок формы.
  const probe = await page.call('Runtime.evaluate', {
    expression: "(function(){var d=document.getElementById('btnDl');var f=document.getElementById('filename');return JSON.stringify({ready:!!d&&d.disabled===false,slug:f?f.value:''});})()",
    returnByValue: true
  })
  const state = JSON.parse(probe.result.value)
  if (!state.ready) die('Нет свежего результата: заполните форму и нажмите «Создать .md» в комбайне.')
  if (!state.slug) die('Пустое имя файла — заполните заголовок.')
  const expected = state.slug + '.md'

  // Браузерный уровень: загрузки в inbox + событие завершения.
  const ver = await getJson('/json/version')
  const browser = makeClient(await connect(ver.webSocketDebuggerUrl))
  await browser.call('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: INBOX, eventsEnabled: true })

  const done = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('загрузка не завершилась за ' + TIMEOUT / 1000 + ' с')), TIMEOUT)
    browser.on((m) => {
      if (m.method !== 'Browser.downloadProgress') return
      if (m.params.state === 'completed') { clearTimeout(timer); resolve() }
      if (m.params.state === 'canceled') { clearTimeout(timer); reject(new Error('загрузка отменена')) }
    })
  })

  // Нажимаем штатную кнопку — счётчики и уникальность abbrlink отрабатывают как при ручном клике.
  await page.call('Runtime.evaluate', { expression: "document.getElementById('btnDl').click()" })
  await done

  try { await access(join(INBOX, expected)) }
  catch { die('Файл ' + expected + ' не появился в inbox/. Проверьте папку загрузок профиля и коллизию имён.') }
  console.log('Скачано: ' + expected)

  // Штатный валидатор и перенос в Astro-проект.
  const r = spawnSync(process.execPath, [join(ROOT, 'scripts', 'promote.mjs')], { cwd: ROOT, stdio: 'inherit' })
  browser.close(); page.close()
  process.exit(r.status == null ? 1 : r.status)
}

main().catch((e) => die(e.message))
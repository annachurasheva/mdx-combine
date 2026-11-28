// scripts/fix-authors.mjs
// БАЗОВЫЙ скрипт для проверок перед публикациями.
// Восстанавливает корректный синтаксис массива authorIds в YAML frontmatter
// и проставляет автора по умолчанию (DEFAULT_AUTHOR — ID из src/data/authors.yaml).
//
// По умолчанию DRY-RUN: только показывает, ЧТО планирует исправить, НИЧЕГО не пишет.
// Реальная запись — только с флагом --apply.
//
// Запуск:
//   node scripts/fix-authors.mjs "src/content/posts"           <- сухой прогон (рекомендуется перед публикацией)
//   node scripts/fix-authors.mjs "src/content/posts" --apply   <- реальная запись
//
// АННОТАЦИЯ (из чего состоит файл):
//   1) аргументы запуска — папка ROOT и флаг --apply;
//   2) RX_BROKEN_AUTHOR_IDS — регулярка, описывающая «сломанный» authorIds;
//   3) processFile() — проверка и починка одного .md;
//   4) walk() — рекурсивный обход папки с отбором только *.md;
//   5) запуск обхода и итоговая сводка.
// Скрипт вспомогательный: комбайн (src/mdx-combine.html) без него обязан работать.

import { readdir, readFile, writeFile, stat } from 'node:fs/promises'
import { basename, extname, join } from 'node:path'
import process from 'node:process'

// ── 1. Аргументы командной строки ──────────────────────────────────────────

// Папка с постами — обязательный позиционный аргумент. Обход рекурсивный.
const ROOT = process.argv[2]
// Режим записи: без флага скрипт работает как DRY-RUN и ничего не меняет на диске.
const APPLY = process.argv.includes('--apply')
// Автор по умолчанию: ID записи 'wikipedia' из src/data/authors.yaml
const DEFAULT_AUTHOR = 'wikipedia'

if (!ROOT) {
  console.error('❌ Укажите папку: node scripts/fix-authors.mjs "путь" [--apply]')
  console.error('   Пример: node scripts/fix-authors.mjs "src/content/posts" --apply')
  process.exit(1)
}

// ── 2. Регулярка «сломанного» authorIds ────────────────────────────────────

// Регулярное выражение ищет сломанный authorIds:
//   1. "authorIds:" в начале строки + перевод строки
//   2. следующая строка НЕ является элементом YAML-массива ("- item", т.е. "- " с пробелом)
// и захватывает эту строку, чтобы решить, что с ней делать (закрывающий "---" сохраняем).
// Группы захвата: 1 — заголовок "authorIds:\n", 2 — содержимое следующей строки, 3 — перевод строки.
const RX_BROKEN_AUTHOR_IDS = /(^authorIds:\s*\r?\n)(?!\s*-[ 	])([^\r\n]*)(\r?\n|$)/gm

// ── 3. Починка одного файла ────────────────────────────────────────────────

// Счётчик исправленных вхождений для итоговой сводки.
let totalFixed = 0

/**
 * Проверяет один markdown-файл и (в режиме --apply) переписывает в нём authorIds.
 *
 * Шаги:
 *   1. читает файл как utf8; ошибка чтения не роняет скрипт — только лог;
 *   2. если совпадений нет — выходит: файл либо корректен, либо authorIds отсутствует;
 *   3. печатает первые 3 совпадения «было → станет» (прозрачность DRY-RUN);
 *   4. собирает исправленный текст: authorIds становится YAML-массивом
 *      с отступом в 2 пробела и автором по умолчанию;
 *   5. пишет результат только при APPLY, иначе помечает файл как пропущенный.
 *
 * @param {string} filePath — путь к .md-файлу
 * @returns {Promise<void>}
 */
async function processFile(filePath) {
  let content
  try {
    content = await readFile(filePath, 'utf8')
  } catch (err) {
    // Ошибка чтения одного файла не должна прерывать обработку всей папки.
    console.error(`[IO] Ошибка чтения ${filePath}: ${err.message}`)
    return
  }

  // Ищем все сломанные authorIds в файле.
  const matches = [...content.matchAll(RX_BROKEN_AUTHOR_IDS)]
  if (!matches.length) {
    return // Файл уже корректен (authorIds — массив) или не содержит authorIds
  }

  console.log(`\n== ${basename(filePath)} — найдено проблемных authorIds: ${matches.length}`)

  // Показываем, ЧТО планируется исправить (для прозрачности)
  matches.slice(0, 3).forEach((m) => {
    console.log(`   Было:   "${m[0].replace(/\n/g, '\\n')}"`)
    console.log(`   Станет: "authorIds:\\n  - ${DEFAULT_AUTHOR}\\n"`)
  })
  // Если совпадений много — не засоряем консоль, остаток показываем числом.
  if (matches.length > 3) {
    console.log(`   … и ещё ${matches.length - 3} совпадение(й)`)
  }

  // Заменяем на корректный YAML-массив с отступом в 2 пробела.
  // Закрывающий разделитель frontmatter "---" при этом сохраняется.
  const fixedContent = content.replace(
    RX_BROKEN_AUTHOR_IDS,
    (match, header, brokenLine, lineEnd) => {
      // Если на месте «мусорной» строки стоит закрывающий ---, терять его нельзя:
      // иначе frontmatter «съест» тело поста.
      const isFrontmatterTerminator = /^---+$/.test(brokenLine.trim())
      if (isFrontmatterTerminator) {
        return `${header}  - ${DEFAULT_AUTHOR}\n${brokenLine}${lineEnd}`
      }
      // Иначе строка была мусором — заменяем её элементом YAML-массива.
      return `${header}  - ${DEFAULT_AUTHOR}\n`
    },
  )

  // Запись на диск — только по явному флагу --apply.
  if (APPLY) {
    try {
      await writeFile(filePath, fixedContent, 'utf8')
      console.log('   -> ✅ записано')
    } catch (err) {
      console.error(`[IO] Ошибка записи ${filePath}: ${err.message}`)
      return
    }
  } else {
    console.log('   -> ⏸️ пропущено (DRY-RUN)')
  }

  // Считаем количество исправленных вхождений, а не количество файлов.
  totalFixed += matches.length
}

// ── 4. Обход папки ─────────────────────────────────────────────────────────

/**
 * Рекурсивно обходит папку и передаёт все найденные *.md в processFile().
 *
 * Правила отбора:
 *   - вложенные папки обходятся рекурсивно;
 *   - обрабатываются только обычные файлы с расширением .md (регистр не важен);
 *   - не-файлы и битые пути пропускаются (проверка через stat).
 *
 * @param {string} dir — путь к папке
 * @returns {Promise<void>}
 */
async function walk(dir) {
  let entries
  try {
    entries = await readdir(dir, { withFileTypes: true })
  } catch (err) {
    // Нет доступа к папке — сообщаем и продолжаем с остальными.
    console.error(`[IO] Ошибка чтения директории ${dir}: ${err.message}`)
    return
  }

  for (const entry of entries) {
    const p = join(dir, entry.name)
    if (entry.isDirectory()) {
      await walk(p)
      continue
    }

    // stat нужен, чтобы не пытаться читать не-файлы; ошибка stat = «пропустить».
    const fileStat = await stat(p).catch(() => null)
    if (!fileStat || !fileStat.isFile()) continue
    if (extname(entry.name).toLowerCase() !== '.md') continue

    await processFile(p)
  }
}

// ── 5. Запуск и итог ───────────────────────────────────────────────────────

console.log(`🔍 Сканирование папки: ${ROOT}`)
console.log(`👤 Автор по умолчанию: ${DEFAULT_AUTHOR} (см. src/data/authors.yaml)`)
await walk(ROOT)

// Итоговая сводка: сколько вхождений нашлось и в каком режиме работали.
console.log(`\n📊 Итого: обработано файлов с ошибками: ${totalFixed}`)
if (!APPLY) {
  console.log('⚠️  Режим DRY-RUN: файлы не были изменены.')
  console.log('💡 Для реального исправления запустите: node scripts/fix-authors.mjs "src/content/posts" --apply')
} else {
  console.log('✅ Изменения успешно записаны на диск.')
}

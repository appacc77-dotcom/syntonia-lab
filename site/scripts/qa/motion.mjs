#!/usr/bin/env node
/**
 * qa:motion — проверка движения и интерактива на заданных ширинах.
 *
 * Движение включено (без prefers-reduced-motion). Скрипт прокручивает страницу шагами, как читатель,
 * и после остановки ищет то, что не должно оставаться: полупрозрачные, размытые или сдвинутые блоки
 * в середине экрана и в самом низу страницы. Эффекты привязаны к прокрутке, поэтому на масштабируемых
 * ширинах результат сравнивается с опорной шириной той же полосы. Затем проверяет интерактив шапки:
 * панель меню открывается и помещается в окно, шапка уходит при прокрутке вниз и возвращается при прокрутке вверх.
 *
 * Проверяется результат `npm run deploy` (корень репозитория).
 *
 * Usage:
 *   node scripts/qa/motion.mjs [--widths 390,820,1024,1440] [--pages index,practice] [--browser webkit]
 *                              [--out .qa/motion] [--url http://host/base/]
 *
 * Результат: <out>/motion.json и <out>/motion.md. Exit: 0 — чисто, 1 — есть находки.
 * Подробно: docs/TESTING.md
 */
import { createServer } from 'node:http'
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, firefox, webkit } from 'playwright'

const SITE = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const REPO = resolve(SITE, '..')
const args = process.argv.slice(2)
const arg = (name, fallback = null) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args[i + 1] : fallback
}
const WIDTHS = arg('widths', '390,820,1024,1440').split(',').map(Number)
const PAGES = arg('pages', 'index,method,masters,practice,library,booking,quiz').split(',')
const OUT = resolve(SITE, arg('out', '.qa/motion'))
mkdirSync(OUT, { recursive: true })
const HEIGHT = { 390: 844, 820: 1180, 1024: 768, 1180: 820, 1440: 900 }

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.ico': 'image/x-icon' }
let server = null
let BASE = arg('url')
if (!BASE) {
  server = createServer((request, response) => {
    let p = decodeURIComponent(new URL(request.url || '/', 'http://x').pathname)
    if (p.endsWith('/')) p += 'index.html'
    try {
      const file = join(REPO, p)
      if (!file.startsWith(REPO) || !statSync(file).isFile()) throw new Error('not file')
      response.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' })
      response.end(readFileSync(file))
    } catch {
      response.writeHead(404); response.end('not found')
    }
  })
  await new Promise((done) => server.listen(0, '127.0.0.1', done))
  BASE = `http://127.0.0.1:${server.address().port}/`
}

/** Блоки в поле зрения, у которых появление не завершилось. zone: доля высоты окна, в которой блок обязан быть готов. */
function unfinished([from, to]) {
  const vh = window.innerHeight
  const found = []
  for (const el of document.querySelectorAll('main [data-node], main .practice-slide, main .voice-card, main .format-tab')) {
    const r = el.getBoundingClientRect()
    if (r.width < 2 || r.height < 2 || r.top < vh * from || r.top + Math.min(r.height, 200) > vh * to) continue
    // скрытые по замыслу: неактивные панели вкладок и свёрнутые ответы
    if (el.closest('[aria-hidden="true"], [hidden], [inert]')) continue
    const s = getComputedStyle(el)
    if (s.visibility === 'hidden') continue
    const flags = []
    if (Number(s.opacity) < 0.8) flags.push(`прозрачность ${Number(s.opacity).toFixed(2)}`)
    if ((parseFloat(s.filter.match(/blur\(([\d.]+)px/)?.[1]) || 0) > 0.5) flags.push(s.filter)
    if (s.translate !== 'none' && s.translate.split(' ').some((v) => Math.abs(parseFloat(v)) > 1)) flags.push(`сдвиг ${s.translate}`)
    if (!flags.length) continue
    // вложенные в уже отмеченный блок не повторяем
    if (found.some((f) => f.node.contains(el))) continue
    found.push({ node: el, id: el.dataset.node || String(el.className).split(' ')[0], flags, text: (el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 40) })
  }
  return found.map(({ id, flags, text }) => ({ id, flags, text }))
}

/**
 * Опорная ширина полосы (см. scripts/scale-fit.mjs): 600 для 601–860 px, 1440 для 861–1439 px.
 * Эффекты привязаны к прокрутке, поэтому часть блоков в любой момент законно «в пути».
 * На масштабируемой ширине ошибкой считается только то, чего нет на опорной при той же прокрутке.
 */
// основные страницы на 601–1199 px не масштабируются: у них своя вёрстка (layouts.css)
const OWN = ['index', 'method', 'masters', 'practice', 'library', 'booking', 'quiz']
const reference = (w, page) => (OWN.includes(page) && w > 600 && w < 1200 ? null : w > 600 && w <= 860 ? 600 : w >= 861 && w < 1440 ? 1440 : null)

const browser = await ({ chromium, webkit, firefox })[arg('browser', 'chromium')].launch()

async function walk(name, width, height, interactive) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 1280, reducedMotion: 'no-preference' })
  const page = await context.newPage()
  const row = { page: name, width, stuck: [], bottom: [], menu: null, header: null }
  try {
    await page.goto(`${BASE}${name === 'index' ? '' : name + '.html'}`, { waitUntil: 'load' })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(2600) // вступление первого экрана
    const total = await page.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y <= total - height; y += Math.round(height / 3)) {
      await page.mouse.wheel(0, Math.round(height / 3))
      await page.waitForTimeout(700)
      for (const item of await page.evaluate(unfinished, [0.12, 0.72])) if (!row.stuck.some((x) => x.id === item.id)) row.stuck.push(item)
    }
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
    await page.waitForTimeout(1600)
    row.bottom = await page.evaluate(unfinished, [0, 1])
    if (interactive) {
      // шапка: ушла при прокрутке вниз, вернулась при прокрутке вверх (на короткой странице ей некуда уходить)
      const headerTop = () => page.evaluate(() => Math.round(document.querySelector('.site-header').getBoundingClientRect().top))
      const down = await headerTop()
      await page.mouse.wheel(0, -200); await page.waitForTimeout(900)
      const up = await headerTop()
      row.header = total - height <= 600 ? 'страница короткая' : down < 0 && up >= 0 ? 'ок' : `вниз ${down}px, вверх ${up}px`
      // панель меню: открывается, помещается в окно, закрывается по Escape
      const burger = page.locator('.site-header-burger')
      if (await burger.isVisible()) {
        await burger.click(); await page.waitForTimeout(900)
        const box = await page.evaluate(() => {
          const r = document.querySelector('.site-menu-panel')?.getBoundingClientRect()
          return r ? { left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), bottom: Math.round(r.bottom), vw: innerWidth, vh: innerHeight } : null
        })
        row.menu = !box ? 'не открылась' : box.left < 0 || box.right > box.vw || box.top < 0 || box.bottom > box.vh ? `выходит за окно: ${JSON.stringify(box)}` : 'ок'
        await page.keyboard.press('Escape'); await page.waitForTimeout(500)
        if (await page.locator('.site-menu-panel').count()) row.menu += ', не закрылась по Escape'
      } else row.menu = 'кнопки меню нет'
    }
  } catch (error) {
    row.error = String(error.message).split('\n')[0]
  }
  await context.close()
  return row
}

const report = []
for (const width of WIDTHS) {
  const height = HEIGHT[width] || Math.round(width * 0.7)
  for (const name of PAGES) {
    const ref = reference(width, name)
    const row = await walk(name, width, height, true)
    if (ref) {
      // та же прокрутка в единицах макета: высота окна опорной ширины пересчитана через масштаб
      const base = await walk(name, ref, Math.round(height * ref / width), false)
      const known = new Set(base.stuck.map((x) => x.id))
      row.byDesign = row.stuck.filter((x) => known.has(x.id)).length
      row.stuck = row.stuck.filter((x) => !known.has(x.id))
    }
    report.push(row)
    console.log(`${name.padEnd(10)} ${String(width).padStart(4)}  в пути:${row.stuck.length}${ref ? ` (как на ${ref}: ${row.byDesign})` : ''} внизу:${row.bottom.length}  шапка:${row.header}  меню:${row.menu}${row.error ? '  ОШИБКА ' + row.error : ''}`)
  }
}
await browser.close()
server?.close()

const line = (x) => `${x.id}: ${x.flags.join(', ')}${x.text ? ` «${x.text}»` : ''}`
const okHeader = (r) => r.header === 'ок' || r.header === 'страница короткая'
const okMenu = (r) => r.menu === 'ок' || r.menu === 'кнопки меню нет'
// на опорных ширинах блоки «в пути» — сведения, а не ошибка
const bad = report.filter((r) => r.error || (reference(r.width, r.page) && r.stuck.length) || r.bottom.length || !okHeader(r) || !okMenu(r))
let md = `# Проверка движения\n\nСтраниц: ${PAGES.length}, ширин: ${WIDTHS.length}. С находками: ${bad.length} из ${report.length}.\n\n`
md += '| Страница | Ширина | В пути, чего нет на опорной | В пути, как на опорной | Не проявилось внизу | Шапка | Меню |\n|---|---|---|---|---|---|---|\n'
for (const r of report) md += `| ${r.page} | ${r.width} | ${r.error ? 'ошибка: ' + r.error : r.stuck.length} | ${r.byDesign ?? 'опорная'} | ${r.bottom.length} | ${r.header ?? ''} | ${r.menu ?? ''} |\n`
for (const r of bad) {
  md += `\n### ${r.page}, ${r.width}px\n`
  if (r.stuck.length) md += r.stuck.map((x) => `- в середине: ${line(x)}`).join('\n') + '\n'
  if (r.bottom.length) md += r.bottom.map((x) => `- внизу: ${line(x)}`).join('\n') + '\n'
}
writeFileSync(join(OUT, 'motion.json'), JSON.stringify(report, null, 1) + '\n')
writeFileSync(join(OUT, 'motion.md'), md)
console.log(`\nqa:motion — ${report.length} проверок, с находками ${bad.length}. Отчёт: ${join(OUT, 'motion.md')}`)
process.exit(bad.length ? 1 : 0)

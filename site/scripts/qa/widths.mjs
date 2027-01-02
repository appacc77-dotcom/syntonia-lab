#!/usr/bin/env node
/**
 * qa:widths — прогон опубликованной сборки по сетке ширин.
 *
 * Открывает каждую страницу на каждой ширине, снимает её целиком и измеряет то, что обычно
 * ломается при адаптации: горизонтальную прокрутку, выступающие блоки, наезды текста,
 * обрезанный текст, искажённые картинки, мелкий кегль и мелкие зоны нажатия.
 *
 * Проверяется результат `npm run deploy` (корень репозитория), а не dev-сервер.
 *
 * Usage:
 *   node scripts/qa/widths.mjs [--widths 768,820,1024] [--pages index,practice] [--set tablet]
 *                              [--out .qa/widths] [--no-shots] [--motion] [--strict] [--url http://host/base/]
 *                              [--browser webkit]
 *
 *   --set      готовый набор ширин: phone | tablet | desktop | all (по умолчанию all)
 *   --pages    имена страниц без .html; по умолчанию основные семь; `--pages all` — все страницы
 *   --motion   не выключать движение (по умолчанию prefers-reduced-motion: reduce, конечные состояния)
 *   --url      проверять уже поднятый сайт, например опубликованный
 *   --browser  chromium (по умолчанию) | webkit (движок Safari) | firefox
 *   --strict   показать и те наезды, что записаны в BY_DESIGN как задуманные
 *
 * Результат: <out>/report.json, <out>/report.md и снимки <out>/<страница>-<ширина>.jpg.
 * Exit: 0 — нет находок уровня «ошибка», 1 — есть. Подробно: docs/TESTING.md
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
const flag = (name) => args.includes(`--${name}`)

/** Сетка ширин. Высота — типичная для устройства, touch — эмулировать ли касание. */
export const VIEWPORTS = [
  { w: 320, h: 568, set: 'phone', touch: true, name: 'малый телефон' },
  { w: 360, h: 780, set: 'phone', touch: true, name: 'Android' },
  { w: 390, h: 844, set: 'phone', touch: true, name: 'iPhone 14/15' },
  { w: 430, h: 932, set: 'phone', touch: true, name: 'iPhone Pro Max' },
  { w: 600, h: 960, set: 'phone', touch: true, name: 'малый планшет' },
  { w: 744, h: 1133, set: 'tablet', touch: true, name: 'iPad mini, книжная' },
  { w: 768, h: 1024, set: 'tablet', touch: true, name: 'iPad 9.7, книжная' },
  { w: 820, h: 1180, set: 'tablet', touch: true, name: 'iPad Air, книжная' },
  { w: 834, h: 1194, set: 'tablet', touch: true, name: 'iPad Pro 11, книжная' },
  { w: 860, h: 1100, set: 'tablet', touch: true, name: 'граница: последний мобильный' },
  { w: 861, h: 1100, set: 'tablet', touch: true, name: 'граница: первый настольный' },
  { w: 1024, h: 768, set: 'tablet', touch: true, name: 'iPad 9.7 альбомная, iPad Pro 12.9 книжная' },
  { w: 1133, h: 744, set: 'tablet', touch: true, name: 'iPad mini, альбомная' },
  { w: 1180, h: 820, set: 'tablet', touch: true, name: 'iPad Air, альбомная' },
  { w: 1194, h: 834, set: 'tablet', touch: true, name: 'iPad Pro 11, альбомная' },
  { w: 1280, h: 800, set: 'desktop', touch: false, name: 'ноутбук 13' },
  { w: 1366, h: 768, set: 'desktop', touch: false, name: 'ноутбук, iPad Pro 12.9 альбомная' },
  { w: 1440, h: 900, set: 'desktop', touch: false, name: 'макет' },
  { w: 1728, h: 1117, set: 'desktop', touch: false, name: 'MacBook Pro 16' },
  { w: 1920, h: 1080, set: 'desktop', touch: false, name: 'Full HD' },
  { w: 2560, h: 1440, set: 'desktop', touch: false, name: 'QHD' },
]
export const MAIN_PAGES = ['index', 'method', 'masters', 'practice', 'library', 'booking', 'quiz']
export const ALL_PAGES = [...MAIN_PAGES, 'practice-detail', 'practice-evening', 'package-full-life', 'practice-anxiety', 'practice-release', 'practice-strength', 'practice-pain', 'practice-warmth', 'practice-fear', 'practice-anger', 'practice-indignation', 'practice-pride', 'practice-confusion', 'package-codes', 'package-space', 'payment-failed', 'library/book', 'library/book-chapter-intro',
  'library/book-chapter', 'library/book-chapter-story', 'library/book-chapter-technique', 'login',
  'account-profile', 'account-practices', 'account-package', 'account-history', 'checkout-confirm', 'thanks-booking',
  'thanks-purchase', 'gift', 'legal-terms', 'legal-privacy', 'legal-consent', 'legal-refund', 'not-found']

const set = arg('set', 'all')
const widths = arg('widths') ? arg('widths').split(',').map(Number) : null
const viewports = widths
  ? widths.map((w) => VIEWPORTS.find((v) => v.w === w) || { w, h: Math.round(w * 0.7), set: 'custom', touch: w < 1280, name: 'своя' })
  : VIEWPORTS.filter((v) => set === 'all' || v.set === set)
const pagesArg = arg('pages')
const pages = !pagesArg ? MAIN_PAGES : pagesArg === 'all' ? ALL_PAGES : pagesArg.split(',')
const OUT = resolve(SITE, arg('out', '.qa/widths'))
const SHOTS = !flag('no-shots')
mkdirSync(OUT, { recursive: true })

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.ico': 'image/x-icon', '.xml': 'application/xml', '.txt': 'text/plain' }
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

/**
 * Наезды, заложенные в макет: рукописное слово поверх строки (1026 на главной, 5161 в практиках, телефон)
 * и ступенчатый заголовок (1278 и 1280 на главной).
 * Пара записана номерами data-node. Чтобы добавить исключение, сначала убедитесь, что оно есть на 1440 px.
 */
export const BY_DESIGN = [['1026', '1026'], ['1278', '1280'], ['5161', '5161']]

/** Измерения внутри страницы. Возвращает находки; ничего не меняет в DOM. */
function measure({ touch, byDesign }) {
  const vw = window.innerWidth
  const doc = document.documentElement
  const label = (el) => {
    const node = el.closest('[data-node]')
    const id = node ? `node ${node.getAttribute('data-node')}` : (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : el.tagName.toLowerCase())
    const text = (el.innerText || el.getAttribute('aria-label') || el.alt || '').trim().replace(/\s+/g, ' ').slice(0, 48)
    return text ? `${id} «${text}»` : id
  }
  // видимый масштаб элемента: свойство zoom на main (scripts/scale-fit.mjs)
  const zoomOf = (el) => {
    if (typeof el.currentCSSZoom === 'number') return el.currentCSSZoom
    let z = 1
    for (let p = el; p && p !== document.documentElement; p = p.parentElement) z *= Number(getComputedStyle(p).zoom) || 1
    return z
  }
  const shown = new Map()
  // не скрыт ли элемент стилями, с учётом предков: неактивные панели вкладок остаются в разметке с opacity 0
  const styled = (el) => {
    if (!el || el === document.body) return true
    if (shown.has(el)) return shown.get(el)
    const s = getComputedStyle(el)
    const ok = s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.05 && styled(el.parentElement)
    shown.set(el, ok)
    return ok
  }
  const visible = (el) => {
    const r = el.getBoundingClientRect()
    return r.width >= 1 && r.height >= 1 && styled(el)
  }
  // предок, который обрезает или прокручивает содержимое по горизонтали
  const clipper = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const s = getComputedStyle(p)
      if (/(auto|scroll|hidden|clip)/.test(s.overflowX)) return p
    }
    return null
  }
  const inFixed = (el) => {
    for (let p = el; p && p !== document.body; p = p.parentElement) {
      const pos = getComputedStyle(p).position
      if (pos === 'fixed' || pos === 'sticky') return true
    }
    return false
  }
  const out = { overflowX: doc.scrollWidth - vw, height: doc.scrollHeight, sticking: [], overlaps: [], clipped: [], distorted: [], small: [], taps: [], narrow: [], orphans: [], lines: {} }
  const counters = {}
  const all = [...document.querySelectorAll('body *')].filter((el) => !el.closest('[aria-hidden="true"], svg, [hidden]'))

  // 1. блоки, выступающие за край окна и ничем не обрезанные
  for (const el of all) {
    if (!visible(el)) continue
    const r = el.getBoundingClientRect()
    if ((r.right > vw + 2 || r.left < -2) && !clipper(el) && !inFixed(el)) {
      const parent = el.parentElement.getBoundingClientRect()
      if (parent.right > vw + 2 || parent.left < -2) continue // сообщаем только о самом внешнем
      out.sticking.push({ el: label(el), left: Math.round(r.left), right: Math.round(r.right) })
    }
  }

  // 2. текстовые листья: наезды, обрезка, кегль, узкие колонки
  const leaves = all.filter((el) => visible(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1))
  const boxes = []
  for (const el of leaves) {
    const s = getComputedStyle(el)
    // строки текста без вложенных подписей для экранных дикторов
    const range = document.createRange()
    const rects = []
    for (const child of el.childNodes) {
      if (child.nodeType === 1 && child.classList.contains('sr-only')) continue
      if (child.nodeType !== 1 && child.nodeType !== 3) continue
      range.selectNode(child)
      rects.push(...[...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1))
    }
    if (!rects.length) continue
    const r = { left: Math.min(...rects.map((x) => x.left)), right: Math.max(...rects.map((x) => x.right)),
      top: Math.min(...rects.map((x) => x.top)), bottom: Math.max(...rects.map((x) => x.bottom)) }
    // getComputedStyle отдаёт кегль без учёта zoom, а размеры блоков — с учётом: приводим к видимому
    const size = parseFloat(s.fontSize) * zoomOf(el)
    const text = el.innerText.trim()
    // текст только для экранных дикторов
    const box = el.getBoundingClientRect()
    if ((box.width <= 2 && box.height <= 2) || /inset\(50%\)/.test(s.clipPath) || s.clip === 'rect(0px, 0px, 0px, 0px)' || el.closest('.sr-only')) continue
    // блок, который сам сокращает свой текст многоточием
    if (/(hidden|clip)/.test(s.overflowX)) { r.left = Math.max(r.left, box.left); r.right = Math.min(r.right, box.right) }
    const clip = clipper(el)
    if (clip) {
      const c = clip.getBoundingClientRect()
      const cs = getComputedStyle(clip)
      const scrolls = /(auto|scroll)/.test(cs.overflowX)
      // многоточие — задуманное сокращение, а не обрезка
      const ellipsis = cs.textOverflow === 'ellipsis' || s.textOverflow === 'ellipsis'
      if (!scrolls && !ellipsis && (r.right > c.right + 2 || r.left < c.left - 2) && r.left < c.right && r.right > c.left) {
        out.clipped.push({ el: label(el), by: Math.round(Math.max(r.right - c.right, c.left - r.left)) })
      }
      // текст в прокручиваемой ленте за краем экрана наездом не считаем
      if (r.left >= c.right || r.right <= c.left) continue
      // невидимая за обрезкой часть ни на что не наезжает
      r.left = Math.max(r.left, c.left); r.right = Math.min(r.right, c.right)
    }
    if (size < 11.5 && text.length > 2) out.small.push({ el: label(el), px: Math.round(size * 10) / 10 })
    // колонка, в которую помещается меньше ~12 знаков, читается плохо
    const lines = new Set(rects.map((x) => Math.round(x.top))).size
    // число строк каждого текстового блока: по нему сверяется перенос с опорной шириной
    const node = el.closest('[data-node]')?.getAttribute('data-node')
    if (node && text.length > 12) {
      counters[node] = (counters[node] || 0) + 1
      out.lines[`${node}#${counters[node]}`] = { n: lines, text: text.replace(/\s+/g, ' ').slice(0, 48) }
    }
    if (lines >= 4 && text.length > 40 && (r.right - r.left) / size < 7) out.narrow.push({ el: label(el), width: Math.round(r.right - r.left), lines })
    // висячее короткое слово в последней строке заголовка
    if (size >= 28 && lines >= 2) {
      const last = rects.filter((x) => Math.round(x.top) === Math.max(...rects.map((y) => Math.round(y.top))))
      const lastWidth = Math.max(...last.map((x) => x.right)) - Math.min(...last.map((x) => x.left))
      if (lastWidth < size * 2.2) out.orphans.push({ el: label(el), last: Math.round(lastWidth) })
    }
    boxes.push({ el, r, y: r.top + window.scrollY, fixed: inFixed(el) })
  }
  boxes.sort((a, b) => a.y - b.y)
  for (let i = 0; i < boxes.length; i++) {
    const a = boxes[i]
    for (let j = i + 1; j < boxes.length; j++) {
      const b = boxes[j]
      if (b.r.top > a.r.bottom) break
      if (a.fixed !== b.fixed || a.el.contains(b.el) || b.el.contains(a.el)) continue
      // соседние куски одной строки текста: перенос внутри абзаца, а не наезд
      if (a.el.parentElement === b.el.parentElement && [a.el, b.el].every((x) => getComputedStyle(x).display === 'inline')) continue
      const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left)
      const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top)
      const pair = [a.el, b.el].map((x) => x.closest('[data-node]')?.getAttribute('data-node') || '')
      if (byDesign.some(([m, n]) => (m === pair[0] && n === pair[1]) || (m === pair[1] && n === pair[0]))) continue
      if (w > 6 && h > 6) out.overlaps.push({ a: label(a.el), b: label(b.el), w: Math.round(w), h: Math.round(h) })
    }
  }

  // 3. картинки с нарушенными пропорциями
  for (const img of document.querySelectorAll('img')) {
    if (!visible(img) || !img.naturalWidth) continue
    const s = getComputedStyle(img)
    if (s.objectFit !== 'fill') continue
    const r = img.getBoundingClientRect()
    const ratio = (r.width / r.height) / (img.naturalWidth / img.naturalHeight)
    if (ratio > 1.06 || ratio < 0.94) out.distorted.push({ el: label(img), ratio: Math.round(ratio * 100) / 100 })
  }

  // 4. зоны нажатия на устройствах с касанием
  if (touch) {
    for (const el of document.querySelectorAll('a, button, [role="button"], input, select, textarea')) {
      if (!visible(el) || el.closest('[aria-hidden="true"]')) continue
      const r = el.getBoundingClientRect()
      const inline = getComputedStyle(el).display === 'inline'
      if (!inline && (r.width < 40 || r.height < 40) && r.width * r.height < 44 * 44) out.taps.push({ el: label(el), size: `${Math.round(r.width)}×${Math.round(r.height)}` })
    }
  }
  for (const key of ['sticking', 'overlaps', 'clipped', 'distorted', 'small', 'taps', 'narrow', 'orphans']) {
    const seen = new Set()
    out[key] = out[key].filter((x) => { const k = JSON.stringify(x.el || x.a + x.b); if (seen.has(k)) return false; seen.add(k); return true }).slice(0, 12)
  }
  return out
}

const browser = await ({ chromium, webkit, firefox })[arg('browser', 'chromium')].launch()
const MOTION = flag('motion')

/** Открыть страницу на ширине и измерить. Старые адреса глав перенаправляют в читалку, поэтому ждём, пока адрес устоится. */
async function check(context, name, v, shot) {
  const url = `${BASE}${name === 'index' ? '' : name + '.html'}`
  let last = null
  for (let attempt = 0; attempt < 3; attempt++) {
    const page = await context.newPage()
    try {
      await page.goto(url, { waitUntil: 'load' }).catch((error) => { if (!/interrupted/.test(error.message)) throw error })
      await page.waitForTimeout(400)
      await page.waitForLoadState('load')
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(400)
      const height = await page.evaluate(() => document.documentElement.scrollHeight)
      for (let y = 0; y < height; y += Math.round(v.h * 0.8)) { await page.evaluate((to) => scrollTo(0, to), y); await page.waitForTimeout(50) }
      await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(400)
      const data = await page.evaluate(measure, { touch: v.touch, byDesign: flag('strict') ? [] : BY_DESIGN })
      if (shot) await page.screenshot({ path: join(OUT, shot), fullPage: true, type: 'jpeg', quality: 72 })
      await page.close()
      return data
    } catch (error) {
      last = error
      await page.close().catch(() => {})
    }
  }
  throw last
}
const newContext = (v) => browser.newContext({ viewport: { width: v.w, height: v.h }, hasTouch: v.touch, isMobile: false,
  reducedMotion: MOTION ? 'no-preference' : 'reduce' })

/**
 * Опорная ширина полосы: внутри полосы вёрстка одна и та же и только масштабируется (scripts/scale-fit.mjs),
 * поэтому переносы строк обязаны совпадать с опорной шириной. null — полоса без масштаба, сверять не с чем.
 * У основных страниц на 601–1199 px своя вёрстка (layouts.css), масштаб начинается с 1200.
 */
const OWN = ['index', 'method', 'masters', 'practice', 'library', 'booking', 'quiz', 'practice-evening', 'package-full-life']
export const reference = (w, page) => (OWN.includes(page) && w > 600 && w < 1200 ? null : w > 600 && w <= 860 ? 600 : w >= 861 && w < 1440 ? 1440 : null)
const refLines = new Map()
async function linesAt(name, w) {
  const key = `${name}@${w}`
  if (!refLines.has(key)) {
    const v = VIEWPORTS.find((x) => x.w === w)
    const context = await newContext(v)
    refLines.set(key, (await check(context, name, v, null)).lines)
    await context.close()
  }
  return refLines.get(key)
}

const report = []
for (const v of viewports) {
  const context = await newContext(v)
  for (const name of pages) {
    try {
      const file = `${name.replace('/', '_')}-${v.w}.jpg`
      const data = await check(context, name, v, SHOTS ? file : null)
      const { lines, ...rest } = data
      if (reference(v.w, name) === null) refLines.set(`${name}@${v.w}`, lines)
      // переносы, не совпавшие с опорной шириной
      const wraps = []
      const ref = reference(v.w, name)
      if (ref) {
        const base = await linesAt(name, ref)
        for (const [key, line] of Object.entries(lines)) {
          if (base[key] && base[key].n !== line.n && base[key].text === line.text) wraps.push({ el: `node ${key.split('#')[0]} «${line.text}»`, was: base[key].n, now: line.n })
        }
      }
      report.push({ page: name, width: v.w, device: v.name, shot: SHOTS ? file : null, ...rest, wraps: wraps.slice(0, 12) })
      const marks = ['sticking', 'overlaps', 'clipped', 'distorted', 'narrow'].map((k) => `${k}:${data[k].length}`).join(' ')
      console.log(`${name.padEnd(28)} ${String(v.w).padStart(4)}  h=${String(data.height).padStart(5)}  overflowX=${data.overflowX}  ${marks} wraps:${wraps.length}`)
    } catch (error) {
      report.push({ page: name, width: v.w, device: v.name, error: String(error.message).split('\n')[0] })
      console.log(`${name} ${v.w} ERROR ${String(error.message).split('\n')[0]}`)
    }
  }
  await context.close()
}
await browser.close()
server?.close()

writeFileSync(join(OUT, 'report.json'), JSON.stringify(report, null, 1) + '\n')
const errors = report.filter((r) => r.error || r.overflowX > 0 || r.sticking?.length || r.overlaps?.length || r.distorted?.length)
let md = `# Прогон по ширинам\n\nСтраниц: ${pages.length}, ширин: ${viewports.length}. Ошибок: ${errors.length} из ${report.length}.\n\n`
md += '| Страница | Ширина | Высота | Гориз. прокрутка | Выступает | Наезды | Обрезано | Искажено | Узко | Висячие | Переносы | Кегль < 12 | Зоны < 44 |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|\n'
for (const r of report) {
  md += r.error ? `| ${r.page} | ${r.width} | ошибка: ${r.error} |\n`
    : `| ${r.page} | ${r.width} | ${r.height} | ${r.overflowX} | ${r.sticking.length} | ${r.overlaps.length} | ${r.clipped.length} | ${r.distorted.length} | ${r.narrow.length} | ${r.orphans.length} | ${r.wraps.length} | ${r.small.length} | ${r.taps.length} |\n`
}
md += '\n## Подробности\n'
for (const r of report) {
  if (r.error) continue
  const parts = []
  for (const [key, title] of [['sticking', 'Выступает'], ['overlaps', 'Наезды'], ['clipped', 'Обрезано'], ['distorted', 'Искажено'], ['narrow', 'Узкая колонка'], ['orphans', 'Висячее слово'], ['wraps', 'Перенос не как на опорной ширине']]) {
    if (r[key].length) parts.push(`- ${title}: ` + r[key].map((x) => x.a ? `${x.a} ↔ ${x.b} (${x.w}×${x.h})` : `${x.el}${x.by ? ` на ${x.by}px` : ''}${x.ratio ? ` ×${x.ratio}` : ''}${x.width ? ` ${x.width}px, строк ${x.lines}` : ''}${x.was ? ` строк ${x.was} → ${x.now}` : ''}`).join('; '))
  }
  if (r.overflowX > 0) parts.unshift(`- Горизонтальная прокрутка: ${r.overflowX}px`)
  if (parts.length) md += `\n### ${r.page}, ${r.width}px (${r.device})\n${parts.join('\n')}\n`
}
writeFileSync(join(OUT, 'report.md'), md)
console.log(`\nqa:widths — ${report.length} проверок, с ошибками ${errors.length}. Отчёт: ${join(OUT, 'report.md')}`)
process.exit(errors.length ? 1 : 0)

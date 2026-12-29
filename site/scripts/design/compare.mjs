#!/usr/bin/env node
/**
 * design:compare — попиксельная сверка сайта с эталонами из FigCraft.
 *
 *   npm run design:compare -- --pages booking --widths 1440,390
 *   npm run design:compare -- --url https://appacc77-dotcom.github.io/syntonia-lab/
 *   npm run design:compare -- --accept      записать текущую разницу как принятую (design/baseline.json)
 *
 * Без --url проверяется сборка в корне репозитория (сначала npm run deploy).
 * Для каждой ширины: снимок сайта, карта отличий и лист «макет, сайт, отличия» в .qa/design.
 *
 * Два движка рисуют буквы немного по-разному, поэтому ноль недостижим и на верной вёрстке. Сравнение идёт
 * с принятой разницей: ошибка — другая высота страницы, рост доли отличий больше чем на --grow
 * (0.3 процентного пункта) или полоса высотой 100 px, где доля отличий изменилась больше чем на --band
 * (0.1 пункта, в любую сторону). На одной машине без правок изменение ровно ноль; на другой системе буквы
 * сглаживаются иначе, там брать --band 4. При подозрении снимок повторяется: размытие стекла изредка сбоит.
 * Ширины из pending в design/pages.json показываются, но ошибкой не считаются.
 */
import { createServer } from 'node:http'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { extname, join, normalize, resolve } from 'node:path'
import pixelmatch from 'pixelmatch'
import { chromium } from 'playwright'
import sharp from 'sharp'
import { arg, DESIGN, flag, hasFile, list, pick, readRegistry, refOf, ROOT } from './lib.mjs'

const OUT = resolve(arg('out') || join(ROOT, '.qa/design'))
const GROW = Number(arg('grow') ?? 0.3), BAND = Number(arg('band') ?? 0.1), STEP = 100
const widths = list('widths')?.map(Number)
const BASE = join(DESIGN, 'baseline.json')
const baseline = existsSync(BASE) ? JSON.parse(readFileSync(BASE, 'utf8')) : {}
mkdirSync(OUT, { recursive: true })

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.md': 'text/plain; charset=utf-8' }
let server, url = arg('url')
if (!url) {
  server = createServer((req, res) => {
    const file = join(ROOT, normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)))
    if (!file.startsWith(ROOT) || !existsSync(file) || !extname(file)) { res.writeHead(404).end(); return }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file))
  })
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
  url = `http://127.0.0.1:${server.address().port}/`
}
if (!url.endsWith('/')) url += '/'

const rgba = (input) => sharp(input, { limitInputPixels: false }).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
async function loadReference(page, width) {
  const parts = [await rgba(refOf(page, width))]
  for (let n = 2; existsSync(refOf(page, `${width}-${n}`)); n++) parts.push(await rgba(refOf(page, `${width}-${n}`)))
  return { data: Buffer.concat(parts.map((p) => p.data)), width: parts[0].info.width, height: parts.reduce((s, p) => s + p.info.height, 0) }
}
/** Снимок частями: Chromium не рисует одним кадром страницы длиннее 16384 px. */
async function capture(browser, page, width) {
  const view = await browser.newPage({ viewport: { width, height: width < 600 ? 844 : 1000 }, reducedMotion: 'reduce', deviceScaleFactor: 1 })
  try {
    await view.goto(url + page.route, { waitUntil: 'load' })
    await view.evaluate(() => document.fonts.ready)
    const height = await view.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y < height; y += 600) { await view.evaluate((to) => scrollTo(0, to), y); await view.waitForTimeout(40) }
    await view.evaluate(() => scrollTo(0, 0))
    await view.evaluate(() => Promise.all([...document.images].map((i) => i.complete || new Promise((ok) => { i.onload = i.onerror = ok }))))
    await view.waitForTimeout(500)
    const parts = []
    for (let y = 0; y < height; y += 8000) parts.push((await rgba(await view.screenshot({ fullPage: true, clip: { x: 0, y, width, height: Math.min(8000, height - y) } }))).data)
    return { data: Buffer.concat(parts), width, height }
  } finally { await view.close() }
}

function compare(ref, site, width, was, key) {
  const h = Math.min(ref.height, site.height), size = width * h * 4
  const a = ref.data.subarray(0, size), b = site.data.subarray(0, size), diff = Buffer.alloc(size)
  const count = pixelmatch(a, b, diff, width, h, { threshold: 0.1, diffColor: [214, 40, 40], alpha: 0.25 })
  const bands = []
  for (let y = 0; y < h; y += STEP) {
    const to = Math.min(y + STEP, h)
    let n = 0
    for (let i = y * width * 4; i < to * width * 4; i += 4) if (diff[i] === 214 && diff[i + 1] === 40) n++
    bands.push(Number((n / ((to - y) * width) * 100).toFixed(2)))
  }
  const share = Number((count / (width * h) * 100).toFixed(2))
  if (flag('bands')) console.log(key, 'полосы, изменение:', bands.map((v, i) => Number((v - (was?.bands[i] ?? 0)).toFixed(2))).join(' '))
  const problems = []
  if (Math.abs(ref.height - site.height) > 1) problems.push(`высота ${site.height}, в макете ${ref.height}`)
  if (was && share > was.share + GROW) problems.push(`отличий ${share}%, было принято ${was.share}%`)
  const hot = bands.map((v, i) => [i * STEP, v, v - (was?.bands[i] ?? 0)]).filter(([, , d]) => was && Math.abs(d) > BAND)
  if (hot.length) problems.push(`изменения на высоте ${hot.slice(0, 6).map(([y]) => `${y}–${y + STEP}`).join(', ')}${hot.length > 6 ? ' и ещё ' + (hot.length - 6) : ''}`)
  if (!was) problems.push('нет принятой разницы: проверить глазами и выполнить --accept')
  return { site, a, b, diff, h, share, bands, problems }
}

const browser = await chromium.launch()
const rows = []
for (const page of pick(readRegistry())) {
  if (!hasFile(page) || !page.route) continue
  for (const { width } of page.frames.filter((f) => !widths || widths.includes(f.width))) {
    const key = `${page.id}@${width}`, pending = page.pending?.includes(width)
    const ref = await loadReference(page, width), was = baseline[key]
    let found
    for (let attempt = 0; attempt < 5; attempt++) {
      const next = compare(ref, await capture(browser, page, width), width, was, key)
      // при записи берётся лучший из трёх снимков, при сверке — первый совпавший с принятым
      if (!found || !flag('accept') || next.share < found.share) found = next
      if (pending || (flag('accept') ? attempt === 2 : !was || !found.problems.length)) break
    }
    const { site, a, b, diff, h, share, bands, problems } = found
    const name = `${page.id}-${width}`
    const raw = { raw: { width, height: h, channels: 4 }, limitInputPixels: false }
    // части по 8000 px: длиннее 16383 px WebP и JPEG неудобны для просмотра
    for (let y = 0, n = 1; y < h; y += 8000, n++) {
      const cut = { left: 0, top: y, width, height: Math.min(8000, h - y) }
      const three = await Promise.all([a, b, diff].map((d) => sharp(d, raw).extract(cut).png({ compressionLevel: 1 }).toBuffer()))
      await sharp({ create: { width: width * 3 + 40, height: cut.height, channels: 3, background: '#8a8560' } })
        .composite(three.map((input, i) => ({ input, left: i * (width + 20), top: 0 }))).jpeg({ quality: 80 }).toFile(join(OUT, `${name}${n > 1 ? `-${n}` : ''}.jpg`))
    }
    // другую высоту принять нельзя: это расхождение вёрстки, а не прорисовки букв
    const accepted = flag('accept') && !pending && Math.abs(ref.height - site.height) <= 1
    if (accepted) baseline[key] = { share, bands }
    const state = pending ? 'ещё не на сайте' : accepted ? 'принято' : problems.length ? 'ОШИБКА' : 'OK'
    rows.push({ key, share, state, problems, name })
    console.log(`${key.padEnd(18)} ${String(share).padStart(6)}%  ${state}${problems.length && state !== 'принято' ? '  ' + problems.join('; ') : ''}`)
  }
}
await browser.close()
server?.close()
if (flag('accept')) writeFileSync(BASE, '{\n' + Object.keys(baseline).sort().map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(baseline[k])}`).join(',\n') + '\n}\n')
const bad = rows.filter((r) => r.state === 'ОШИБКА').length
writeFileSync(join(OUT, 'report.md'), `# Сверка с макетами\n\nЛист слева направо: макет, сайт, отличия (красным).\n\n| Страница | Отличий | Итог | Подробно | Лист |\n|---|---|---|---|---|\n${rows.map((r) => `| ${r.key} | ${r.share}% | ${r.state} | ${r.problems.join('; ')} | [${r.name}.jpg](${r.name}.jpg) |`).join('\n')}\n`)
console.log(`\ndesign:compare — ${rows.length} проверок, с ошибками ${bad}. Отчёт: ${join(OUT, 'report.md')}`)
process.exitCode = bad ? 1 : 0

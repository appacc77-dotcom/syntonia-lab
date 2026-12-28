#!/usr/bin/env node
/**
 * header:fit — считает, на какой ширине какие пункты помещаются в шапку.
 *
 * Открывает страницу в браузере с настоящими шрифтами и стилями, для каждого состава шапки измеряет
 * наименьшую ширину окна и пишет src/interactive/components/SiteHeader.fit.css.
 * Почему не в браузере посетителя: страницы приходят готовым HTML, и измерение на месте
 * дало бы скачок шапки при загрузке. Медиазапросы работают до первого кадра.
 *
 *   npm run header:fit     пересчитать (нужен Chromium: npx playwright install chromium)
 *   … -- --check           только проверить, что расчёт свежий; входит в npm run build, браузер не нужен
 */
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const SITE = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = resolve(SITE, 'src/interactive')
const OUT = resolve(SRC, 'components/SiteHeader.fit.css')
const PAGE_EDGE = 16 // шапка уже окна на 8px с каждой стороны
const LOGO_GAP = 20 // наименьший просвет между логотипом и кнопкой, когда пунктов в шапке нет
const STEP = 10 // границы округляются вверх

const { CTA, HEADER_ITEMS, KEEP_TOGETHER } = await import(pathToFileURL(resolve(SRC, 'navigation/menu.js')).href)
const labels = HEADER_ITEMS.map((item) => item.short ?? item.label)
const inputs = JSON.stringify([labels, KEEP_TOGETHER, CTA.label, readFileSync(resolve(SRC, 'components/SiteHeader.css'), 'utf8').replace(/\r/g, '')])
const stamp = createHash('sha256').update(inputs).digest('hex').slice(0, 12)

if (process.argv.includes('--check')) {
  if (existsSync(OUT) && readFileSync(OUT, 'utf8').includes(`отпечаток ${stamp}`)) {
    console.log('header-fit: PASS — ширины шапки соответствуют меню')
    process.exit(0)
  }
  console.error('header-fit: FAIL — меню или вид шапки изменились, ширины не пересчитаны. Выполните: npm run header:fit')
  process.exit(1)
}

// Составы шапки от полного к пустому: по одному с конца до KEEP_TOGETHER, затем сразу ноль.
const counts = []
for (let n = labels.length; n > 0 && (n === labels.length || n >= KEEP_TOGETHER); n -= 1) counts.push(n)

if (!existsSync(OUT)) writeFileSync(OUT, '')

const { createServer } = await import('vite')
const { chromium } = await import('playwright')
const server = await createServer({ root: SITE, logLevel: 'error', server: { port: 0, host: '127.0.0.1' } })
await server.listen()
const browser = await chromium.launch()
let need
let cta
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 600 } })
  await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/method.html`)
  await page.waitForSelector('.site-header')
  await page.evaluate(async () => {
    await Promise.all(['400 17px "Golos Text"'].map((font) => document.fonts.load(font, 'Мм')))
    await document.fonts.ready
  })
  if (!(await page.evaluate(() => document.fonts.check('400 17px "Golos Text"', 'Мм')))) throw new Error('шрифт шапки не загрузился')
  // Прошлый расчёт не должен влиять на новый.
  await page.evaluate(() => {
    const previous = document.querySelector('style[data-vite-dev-id$="SiteHeader.fit.css"]')
    if (!previous) throw new Error('не найден прошлый расчёт SiteHeader.fit.css')
    previous.remove()
  })
  const measure = (count, burger) => page.evaluate(([count, burger]) => {
    document.querySelector('#fit')?.remove()
    const style = Object.assign(document.createElement('style'), { id: 'fit' })
    style.textContent = `
      .site-header.site-header { width: max-content; }
      .site-header .site-header-nav { display: ${count ? 'flex' : 'none'}; flex: none; max-width: none; }
      .site-header .site-header-nav a { display: none; }
      .site-header .site-header-nav a:nth-child(-n + ${count}) { display: flex; }
      .site-header .site-header-cta.site-header-cta { display: flex; }
      .site-header .site-header-burger.site-header-burger { display: ${burger ? 'block' : 'none'}; }`
    document.head.append(style)
    return document.querySelector('.site-header').getBoundingClientRect().width
  }, [count, burger])
  const round = (width) => Math.ceil((width + PAGE_EDGE) / STEP) * STEP
  // Отступы шапки зависят от ширины окна, поэтому измеряем в окне той ширины, которую получили,
  // и повторяем, пока ответ не перестанет расти.
  const fit = async (count, burger, extra = 0) => {
    let width = 480
    for (let i = 0; i < 20; i += 1) {
      await page.setViewportSize({ width, height: 600 })
      const next = round((await measure(count, burger)) + extra)
      if (next <= width) return next
      width = next
    }
    throw new Error('ширина шапки не сходится: проверьте отступы в SiteHeader.css')
  }
  need = []
  for (const count of counts) need.push(await fit(count, count < labels.length))
  cta = await fit(0, true, LOGO_GAP)
} finally {
  await browser.close()
  await server.close()
}

// Состав может не дать выигрыша: ушёл короткий пункт, но появился бургер. Такой шаг пропускаем.
const steps = counts.map((count, i) => ({ count, width: need[i] })).filter((step, i) => i === 0 || step.width < Math.min(...need.slice(0, i)))
const last = steps.at(-1).width
let css = `/* Создан командой npm run header:fit — руками не править. Как менять шапку: docs/HEADER.md
   отпечаток ${stamp} */
/* от ${steps[0].width}px помещается всё: ${labels.join(', ')} */
@media (width >= ${steps[0].width}px) {
  .site-header .site-header-burger { display: none; }
}
`
steps.slice(1).forEach((step, i) => {
  css += `/* в бургер уходит: ${labels.slice(step.count, steps[i].count).join(', ')} */
@media (width < ${steps[i].width}px) {
  .site-header .site-header-nav a:nth-child(n + ${step.count + 1}) { display: none; }
}
`
})
css += `/* в бургер уходят все пункты */
@media (width < ${last}px) {
  .site-header .site-header-nav { display: none; }
  .site-header .site-header-cta { margin-left: auto; }
}
/* в бургер уходит: ${CTA.label} */
@media (width < ${cta}px) {
  .site-header .site-header-cta { display: none; }
  .site-header .site-header-tools { margin-left: auto; }
}
`
writeFileSync(OUT, css)
console.log(`header-fit: OK — ${steps.map((s) => `${s.count} пунктов от ${s.width}px`).join(', ')}; «${CTA.label}» от ${cta}px`)

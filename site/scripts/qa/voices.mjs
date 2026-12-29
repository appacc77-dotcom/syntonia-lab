// Проверка ленты «Голоса» на главной с включёнными эффектами.
// node scripts/qa/voices.mjs [--url http://127.0.0.1:5511/syntonia-lab] [--browser chromium|webkit] [--widths 390,820,1024,1440]
import * as playwright from 'playwright'

const arg = (name, fallback) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : fallback }
const url = arg('url', 'http://127.0.0.1:5511/syntonia-lab')
const widths = arg('widths', '320,390,820,1024,1440,1920').split(',').map(Number)
const browser = await playwright[arg('browser', 'chromium')].launch()
let failed = 0

for (const width of widths) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, hasTouch: true })
  const page = await context.newPage()
  await page.goto(`${url}/index.html`, { waitUntil: 'networkidle' })
  // Появление закончено, когда снята метка data-sample. В медленной эмуляции это до 10 секунд.
  const arrived = async () => { await page.waitForTimeout(600); await page.waitForFunction(() => !document.querySelector('.voice-track').dataset.sample, null, { timeout: 20000 }).catch(() => {}) }
  const end = await page.evaluate(() => document.querySelector('.voice-track').getBoundingClientRect().top + scrollY - 200)
  for (let y = 0; y < end; y += 350) { await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(50) }
  await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), end)
  await arrived()

  // Главная карточка окна, её прозрачность и пустое место справа.
  const state = () => page.evaluate(() => {
    const track = document.querySelector('.voice-track')
    const box = track.parentElement.getBoundingClientRect()
    const seen = [...track.children].map((el, i) => ({ i, r: el.getBoundingClientRect(), o: +getComputedStyle(el).opacity }))
      .filter(c => c.r.right > box.left + 2 && c.r.left < box.right - 2)
    const lead = seen.find(c => Math.abs(c.r.left - box.left) < 2)
    return { lead: lead ? lead.i % 12 : null, faded: seen.some(c => c.o < .99), empty: !seen.length || Math.max(...seen.map(c => c.r.right)) < box.right - 60,
      dot: [...document.querySelectorAll('.voice-controls [role=tab]')].findIndex(b => b.getAttribute('aria-selected') === 'true'), x: new DOMMatrix(getComputedStyle(track).transform).m41 }
  })
  const problems = []
  const check = async (label, want) => {
    const s = await state()
    if (s.lead !== want || s.dot !== want || s.faded || s.empty) problems.push(`${label}: ждали ${want + 1}, ${JSON.stringify(s)}`)
  }
  const next = page.getByLabel('Следующий отзыв'), prev = page.getByLabel('Предыдущий отзыв')
  const dot = i => page.locator('.voice-controls [role=tab]').nth(i)
  const rest = () => page.waitForTimeout(750)

  await check('старт', 0)
  for (let i = 1; i <= 13; i++) { await next.click(); await rest(); await check(`вперёд ${i}`, i % 12) }
  for (let i = 0; i >= -2; i--) { await prev.click(); await rest(); await check(`назад ${i}`, (i + 12) % 12) }
  // Быстрые нажатия через границу круга: без пустот и без сбоя счёта.
  for (let i = 0; i < 5; i++) { await next.click(); await page.waitForTimeout(90); const s = await state(); if (s.empty || s.faded) problems.push(`быстро ${i}: ${JSON.stringify(s)}`) }
  await rest(); await check('быстро вперёд', 3)
  for (let i = 0; i < 5; i++) { await prev.click(); await page.waitForTimeout(90); const s = await state(); if (s.empty || s.faded) problems.push(`быстро назад ${i}: ${JSON.stringify(s)}`) }
  await rest(); await check('быстро назад', 10)
  await dot(5).click(); await rest(); await check('точка 6', 5)
  await dot(0).click(); await rest(); await check('точка 1', 0)

  const swipe = (dx, dy) => page.evaluate(([dx, dy]) => {
    const el = document.querySelector('.voice-track')
    const fire = (type, x, y) => { const e = new Event(type, { bubbles: true }); const p = [{ clientX: x, clientY: y }]; Object.assign(e, { touches: type === 'touchend' ? [] : p, changedTouches: p }); el.dispatchEvent(e) }
    fire('touchstart', 200, 300); fire('touchend', 200 + dx, 300 + dy)
  }, [dx, dy])
  await swipe(-90, 10); await rest(); await check('палец влево', 1)
  await swipe(-60, 200); await rest(); await check('вертикальная прокрутка', 1)
  await swipe(90, 5); await rest(); await check('палец вправо', 0)
  await page.locator('.voice-track').locator('..').focus(); await page.keyboard.press('ArrowRight'); await rest(); await check('клавиша вправо', 1)

  // Прокрутка: ушли и вернулись, карточка на месте.
  await page.evaluate(y => scrollTo({ top: y - 2500, behavior: 'instant' }), end); await page.waitForTimeout(500)
  await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), end); await arrived(); await check('возврат к блоку', 1)

  failed += problems.length
  console.log(`${width}px: ${problems.length ? 'ошибок ' + problems.length : 'ок'}`)
  problems.slice(0, 6).forEach(p => console.log('  ' + p))
  await context.close()
}
await browser.close()
process.exit(failed ? 1 : 0)

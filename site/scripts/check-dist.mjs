#!/usr/bin/env node
/**
 * Проверка собранного site/dist перед публикацией.
 *
 *  1. есть HTML-оболочка на каждый маршрут data/routes.json (и она не пустая);
 *  2. один main-*.js и один main-*.css в dist/assets;
 *  3. переносимость: в href/src/style и CSS url() нет корневых URL (`/assets/...`) —
 *     иначе сайт не откроется под любым адресом. В class-литералах Tailwind
 *     `url(/assets/...)` — инертный текст имени класса, его не проверяем;
 *  4. бюджет бандла: main-*.js gzip ≤ 300 КБ.
 *
 *  5. отправка заявок включена только с заполненными данными оператора (data/operator.json), ИНН необязателен,
 *     но если вписан, проверяется по контрольным цифрам. Посмотреть черновик без них: SYNTONIA_DRAFT=1 npm run deploy.
 *
 * Exit: 0 PASS, 1 FAIL, 2 ERROR.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'

const SITE = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(SITE, 'dist')
const ASSETS = join(DIST, 'assets')
const JS_BUDGET_GZIP = 300 * 1024

if (!existsSync(DIST) || !existsSync(ASSETS)) {
  console.error('dist: ERROR — нет site/dist (сначала vite build)')
  process.exit(2)
}

const routes = JSON.parse(readFileSync(join(SITE, 'data/routes.json'), 'utf8')).routes.map((r) => r.route)
const problems = []

for (const route of routes) {
  const file = route === '/' ? 'index.html' : route.replace(/^\//, '')
  const abs = join(DIST, file)
  if (!existsSync(abs)) { problems.push(`${file}: нет файла`); continue }
  const html = readFileSync(abs, 'utf8')
  if (html.length < 2000) problems.push(`${file}: подозрительно пустая страница (${html.length} B)`)
  if (!html.includes('id="root" data-prerendered="true"')) problems.push(`${file}: нет SSG-разметки в #root`)
}

for (const route of routes) {
  const file = route === '/' ? 'index.html' : route.replace(/^\//, '')
  const abs = join(DIST, file)
  if (!existsSync(abs)) continue
  const html = readFileSync(abs, 'utf8')
  for (const m of html.matchAll(/\b(href|src|action|poster)="([^"]*)"/g)) {
    const value = m[2]
    if (value.startsWith('/') && !value.startsWith('//')) problems.push(`${file}: ${m[1]}="${value}"`)
  }
}

const json = (name) => JSON.parse(readFileSync(join(SITE, 'data', name), 'utf8'))
/** ИНН физлица и ИП: 12 цифр, две последние контрольные. */
const innOk = (inn) => {
  const d = [...String(inn)].map(Number), w = [3, 7, 2, 4, 10, 3, 5, 9, 4, 6, 8]
  const sum = (k) => w.slice(11 - k).reduce((s, v, i) => s + v * d[i], 0) % 11 % 10
  return /^\d{12}$/.test(inn) && sum(10) === d[10] && sum(11) === d[11]
}
if (json('form-config.json').endpoint && !process.env.SYNTONIA_DRAFT) {
  const operator = json('operator.json')
  for (const key of ['name', 'address', 'term', 'published']) if (!operator[key]) problems.push(`operator.json: не заполнено ${key}`)
  if (operator.inn && !innOk(operator.inn)) problems.push('operator.json: ИНН неверный (12 цифр, контрольные не сходятся)')
}

const assets = readdirSync(ASSETS)
const mains = assets.filter((name) => /^main-.*\.js$/.test(name))
const styles = assets.filter((name) => /^main-.*\.css$/.test(name))
if (mains.length !== 1) problems.push(`ожидался один main-*.js, найдено ${mains.length}: ${mains.join(', ')}`)
if (styles.length !== 1) problems.push(`ожидался один main-*.css, найдено ${styles.length}: ${styles.join(', ')}`)

let gzipKb = 0
for (const name of mains) {
  const buf = readFileSync(join(ASSETS, name))
  const gzip = gzipSync(buf).length
  gzipKb = Math.round(gzip / 1024)
  if (gzip > JS_BUDGET_GZIP) problems.push(`${name}: gzip ${gzipKb} КБ > бюджета ${JS_BUDGET_GZIP / 1024} КБ`)
  // строки url(/assets/...) в JS — это className-литералы React, а не URL (как в HTML class=);
  // их переименовывает публикационный шаг scripts/publish.mjs.
}
if (problems.length) {
  console.error(`dist: FAIL — ${problems.length} проблем`)
  for (const p of problems.slice(0, 20)) console.error('  - ' + p)
  process.exit(1)
}
const bytes = routes.reduce((sum, route) => {
  const file = route === '/' ? 'index.html' : route.replace(/^\//, '')
  return sum + statSync(join(DIST, file)).size
}, 0)
console.log(`dist: PASS — ${routes.length} маршрутов, ${(bytes / 1024).toFixed(0)} КБ HTML, main js gzip ${gzipKb} КБ`)

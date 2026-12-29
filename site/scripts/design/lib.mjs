/** Общее для команд design:*. Реестр макетов — design/pages.json. */
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')
export const DESIGN = join(ROOT, 'design')
const REGISTRY = join(DESIGN, 'pages.json')

export const readRegistry = () => JSON.parse(readFileSync(REGISTRY, 'utf8'))
export const writeRegistry = (data) => writeFileSync(REGISTRY, JSON.stringify(data, null, 2) + '\n')
export const dirOf = (page) => join(DESIGN, page.id)
export const fileOf = (page) => join(dirOf(page), `${page.id}.figcraft`)
export const refOf = (page, width) => join(dirOf(page), 'reference', `${width}.webp`)
export const sha = (file) => createHash('sha256').update(readFileSync(file)).digest('hex')
export const hasFile = (page) => existsSync(fileOf(page))

export const arg = (name) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? null : process.argv[i + 1] ?? '' }
export const flag = (name) => process.argv.includes(`--${name}`)
export const list = (name) => arg(name)?.split(',').map((s) => s.trim()).filter(Boolean) ?? null

/** Страницы из --pages; неизвестное имя — ошибка, а не тихий пропуск. */
export function pick(registry) {
  const ids = list('pages')
  if (!ids) return registry.pages
  return ids.map((id) => {
    const page = registry.pages.find((p) => p.id === id)
    if (!page) { console.error(`design: нет страницы «${id}» в design/pages.json`); process.exit(1) }
    return page
  })
}

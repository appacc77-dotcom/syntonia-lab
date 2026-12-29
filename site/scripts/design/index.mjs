#!/usr/bin/env node
/**
 * design:index — README каждой страницы и общая таблица design/README.md из реестра.
 *   --check   ничего не писать, проверить: файлы на месте, эталоны выгружены из текущего файла, README свежие
 * Текст между метками «начало/конец» создаётся командой, остальное в README можно писать руками.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { DESIGN, dirOf, fileOf, flag, hasFile, readRegistry, refOf, sha } from './lib.mjs'

const SITE = 'https://appacc77-dotcom.github.io/syntonia-lab/'
const START = '<!-- design:index начало, руками не править -->'
const END = '<!-- design:index конец -->'
const CHECK = flag('check')
const problems = []
const registry = readRegistry()

function put(file, head, body) {
  const old = existsSync(file) ? readFileSync(file, 'utf8') : `${head}\n\n${START}\n${END}\n`
  const next = old.slice(0, old.indexOf(START) + START.length) + `\n${body.trim()}\n` + old.slice(old.indexOf(END))
  if (next === old && existsSync(file)) return
  if (CHECK) problems.push(`${file.slice(DESIGN.length + 1)} устарел: npm run design:index`)
  else writeFileSync(file, next)
}

for (const page of registry.pages) {
  if (!CHECK) mkdirSync(dirOf(page), { recursive: true })
  const live = page.route ? `[${page.route}](${SITE}${page.route})` : 'ещё нет'
  let body = `| | |\n|---|---|\n| Состояние | ${page.status} |\n| На сайте | ${live} |\n`
  if (hasFile(page)) {
    if (page.source !== sha(fileOf(page))) problems.push(`${page.id}: файл FigCraft изменился после выгрузки эталонов: npm run design:refs -- --pages ${page.id}`)
    body += `| Макет | [${page.id}.figcraft](${page.id}.figcraft) |\n\n![Все ширины](preview.jpg)\n\n| Ширина | Размер | Рамка в файле | Эталон | На сайте |\n|---|---|---|---|---|\n`
    for (const f of page.frames ?? []) {
      if (!existsSync(refOf(page, f.width))) problems.push(`${page.id}: нет эталона ${f.width}`)
      const wait = page.pending?.includes(f.width)
      body += `| ${f.width} | ${f.width} × ${f.height} | ${f.name} | [${f.width}.webp](reference/${f.width}.webp)${f.height > 16000 ? `, [продолжение](reference/${f.width}-2.webp)` : ''} | ${wait ? 'ещё не перенесено' : page.route ? 'да' : 'нет'} |\n`
    }
    body += `\nСверка с сайтом: \`npm run design:compare -- --pages ${page.id}\` из папки \`site/\`.\n`
  } else {
    body += `\nСюда нужен файл \`${page.id}.figcraft\`: одна страница, рядом рамки всех ширин. ${page.need ?? ''}\nПорядок: [../README.md](../README.md#добавить-макет-новой-страницы).\n`
  }
  put(join(dirOf(page), 'README.md'), `# ${page.name}`, body)
}

const row = (p) => `| [${p.name}](${p.id}/) | ${p.route ? `[${p.route}](${SITE}${p.route})` : '—'} | ${p.frames?.map((f) => f.width).join(', ') || '—'} | ${p.status} |`
put(join(DESIGN, 'README.md'), '# Макеты', `| Страница | На сайте | Ширины | Состояние |\n|---|---|---|---|\n${registry.pages.map(row).join('\n')}`)

if (problems.length) { console.error(problems.map((p) => `design:index — ${p}`).join('\n')); process.exitCode = 1 } else console.log(`design:index — OK, страниц ${registry.pages.length}, с макетом ${registry.pages.filter(hasFile).length}`)

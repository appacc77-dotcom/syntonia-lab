#!/usr/bin/env node
/**
 * scale:fit — пропорциональный масштаб вёрстки между опорными ширинами.
 *
 * Разметка из Figma свёрстана под 1440 px и сама не сжимается: на 1024 px карточки и заголовки
 * обрезаются. Вместо правки каждого блока весь `main` уменьшается свойством `zoom`
 * до отношения «ширина окна / 1440», а шапка получает обратный коэффициент и остаётся в своём
 * размере (её состав по ширинам считает header:fit).
 *
 * То же для планшета в книжной ориентации: мобильный слой собран под телефон и на 744–860 px
 * растягивается с пустотами справа. От 601 до 860 px он показывается как на 600 px и увеличивается.
 *
 * Коэффициент задан ступенями по STEP px: медиазапросы работают с первого кадра и не требуют
 * скрипта в браузере. Коэффициент ступени считается по её верхней ширине, поэтому внутри ступени
 * макет на 1–5 px уже 1440 (уже 600 для телефонной вёрстки), а не шире. Это важно: шире опорной
 * ширины блоки перестают заполнять экран и у края появляется полоска фона, а до 1280 px вниз
 * настольная вёрстка тянется сама. По той же причине не мешает полоса прокрутки Windows:
 * она отнимает у макета около 17 px, и он остаётся в том же безопасном диапазоне.
 *
 * Usage: node scripts/scale-fit.mjs [--check]
 * Пишет src/scale.css. Параметры ниже; после правки запустить команду и npm run deploy.
 * Подробно: docs/RESPONSIVE.md
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const SITE = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = resolve(SITE, 'src/scale.css')

/** Ширина настольного макета. */
export const DESIGN = 1440
/** Первая ширина настольного макета: до неё включительно работает мобильный слой (mobile.css). */
export const FROM = 861
/** Ширина, на которой мобильный слой выглядит собранно; шире неё он пропорционально увеличивается. */
export const PHONE = 600
/** Страницы со своей планшетной вёрсткой: data-node у main, тот же список в src/layouts.css. Страницы практик и пакетов (.practice-page) свёрстаны на все ширины сами. */
export const LAYOUTS = [951, 9023, 2692, 5008, 3199, 8230, 5950]
const OWN = `:is(${LAYOUTS.map((n) => `[data-node='${n}']`).join(', ')}, .practice-page)`
/** Последняя ширина планшетной вёрстки (layouts.css): до неё они не масштабируются. */
export const TABLET = 1199
/** Больше этой ширины страница целиком, вместе с шапкой, увеличивается: на 2560 px вид как на 1920. */
export const WIDE = 1920
/** Ширина, на которой увеличение останавливается (коэффициент 2). */
export const WIDE_MAX = 3840
/** Шаг ступеней увеличения, px. Коэффициент берётся по нижней ширине ступени: окно не уже WIDE. */
export const WIDE_STEP = 32
/** Шаг ступеней, px. */
export const STEP = 4

const round = (n) => Number(n.toFixed(4))
let css = `/* Создан командой npm run scale:fit, руками не править. Параметры: scripts/scale-fit.mjs
   Настольный макет ${DESIGN} px пропорционально уменьшается от ${FROM} до ${DESIGN - 1} px.
   Мобильная вёрстка шириной ${PHONE} px пропорционально увеличивается от ${PHONE + 1} до ${FROM - 1} px.
   Настольный вид ${WIDE} px пропорционально увеличивается от ${WIDE + 1} до ${WIDE_MAX} px (--wide-zoom).
   Описание: docs/RESPONSIVE.md
   --page-zoom       коэффициент страницы
   --page-zoom-back  обратный коэффициент для того, что должно остаться в своём размере */
@media (min-width: ${PHONE + 1}px) and (max-width: ${DESIGN - 1}px) {
  /* читалка не меняется: в ней текст книги, а не макет */
  main:not(.reader, ${OWN}), main.reader > .site-footer { zoom: var(--page-zoom); }
  main:not(.reader, ${OWN}) > .site-header-place { zoom: var(--page-zoom-back); }
}
@media (min-width: ${TABLET + 1}px) and (max-width: ${DESIGN - 1}px) {
  /* страницы со своей планшетной вёрсткой (layouts.css) масштабируются только выше неё */
  main${OWN} { zoom: var(--page-zoom); }
  main${OWN} > .site-header-place { zoom: var(--page-zoom-back); }
}
`
const steps = (first, last, base) => {
  for (let from = first; from <= last; from += STEP) {
    const to = Math.min(from + STEP - 1, last)
    const zoom = round(to / base)
    css += `@media (min-width: ${from}px) and (max-width: ${to}px) { :root { --page-zoom: ${zoom}; --page-zoom-back: ${round(1 / zoom)}; } }\n`
  }
}
steps(PHONE + 1, FROM - 1, PHONE)
steps(FROM, DESIGN - 1, DESIGN)
css += `@media (min-width: ${WIDE + 1}px) {\n  /* широкие экраны: увеличивается вся страница, шапка тоже */\n  main { zoom: var(--wide-zoom); }\n  /* то, что лежит в body рядом со страницей; --top и --edge меню измерены в пикселях экрана */\n  .site-menu-panel, .reader-ref-card, #nnotice { zoom: var(--wide-zoom); }\n  .site-menu[data-kind=account] .site-menu-panel { top: calc(var(--top) / var(--wide-zoom)); right: calc(var(--edge) / var(--wide-zoom)); max-height: calc((100dvh - var(--top)) / var(--wide-zoom) - 14px); }\n}\n`
for (let from = WIDE; from <= WIDE_MAX; from += WIDE_STEP) {
  css += `@media (min-width: ${Math.max(from, WIDE + 1)}px) { :root { --wide-zoom: ${round(from / WIDE)}; } }\n`
}

if (process.argv.includes('--check')) {
  if (!existsSync(OUT) || readFileSync(OUT, 'utf8') !== css) {
    console.error('scale-fit: src/scale.css устарел. Выполните npm run scale:fit')
    process.exit(1)
  }
  console.log('scale-fit: OK')
} else {
  writeFileSync(OUT, css)
  console.log(`scale-fit: OK — телефонная вёрстка ×1…×${round((FROM - 1) / PHONE)} на ${PHONE + 1}–${FROM - 1} px, настольный макет ×${round((FROM + STEP - 1) / DESIGN)}…×1 на ${FROM}–${DESIGN - 1} px`)
}

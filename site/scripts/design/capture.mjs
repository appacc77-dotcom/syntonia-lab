#!/usr/bin/env node
/**
 * design:capture — пересобрать макеты FigCraft по собранному сайту.
 *
 *   npm run design:capture                                 все страницы, у которых есть макет, 6 ширин
 *   npm run design:capture -- --pages index --widths 1920  выборочно, остальные рамки файла не меняются
 *
 *   npm run design:capture -- --states                     только файлы состояний (раскрытые списки)
 *
 * Обратный путь к обычному: когда сайт поправлен с согласия владельца, а макет отстал.
 * Сначала npm run deploy, после — design:refs и design:compare. Если в макете есть правки, которых ещё нет
 * на сайте, команда их сотрёт: она заменяет рамку целиком.
 *
 * Страница раскладывается на SVG (живой текст, фото заливкой с плотностью 1.5), FigCraft собирает из него рамку.
 * Не передаётся: размытие стекла под шапкой, точная плотность букв (рисует другой движок).
 * Нужны FigCraft 0.21+ (FIGCRAFT_CLI) и шрифты из design/fonts.
 */
import { copyFileSync, existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { frames, session } from './figcraft.mjs'
import { fileOf, flag, hasFile, list, pick, readRegistry } from './lib.mjs'
import { serve } from './serve.mjs'

const only = list('widths')?.map(Number)
const server = await serve()
const browser = await chromium.launch()

/** Чистка под FigCraft: он рисует повторную заливку вторым слоем и не скругляет прямоугольник в обрезке. */
function forFigcraft(svg) {
  const twice = /(<rect x="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)" rx="[^"]+"[^>]*?fill="(url\([^)]+\))"[^>]*\/>)<rect x="\2" y="\3" width="\4" height="\5"(?: id="[^"]*")? fill="\6"[^>]*\/>/g
  const round = (_, ...v) => {
    const [x, y, w, h] = v.slice(0, 4).map(Number), r = Math.min(Number(v[4]), w / 2, h / 2), X = x + w, Y = y + h
    return `<path d="M${x + r} ${y}H${X - r}A${r} ${r} 0 0 1 ${X} ${y + r}V${Y - r}A${r} ${r} 0 0 1 ${X - r} ${Y}H${x + r}A${r} ${r} 0 0 1 ${x} ${Y - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z"/></clipPath>`
  }
  return svg.replace(twice, '$1').replace(/<rect x="([\d.-]+)" y="([\d.-]+)" width="([\d.]+)" height="([\d.]+)" rx="([\d.]+)" \/><\/clipPath>/g, round)
}

/** Файл новой страницы начинают с копии чужого макета: имена рамок меняются на свои. */
const nameOf = (page, old, width) => old.startsWith(page.name) ? old : `${page.name} ${width}${old.includes(' · ') ? ` · ${old.split(' · ').slice(1).join(' · ')}` : ''}`

async function shoot(page, width, name, open) {
  const view = await browser.newPage({ viewport: { width, height: width < 600 ? 844 : 1000 }, reducedMotion: 'reduce' })
  try {
    await view.goto(server.url + page.route, { waitUntil: 'networkidle' })
    await view.evaluate(() => document.fonts.ready)
    if (open) {
      // раскрытие одного списка не должно закрывать другой: нажимаются все, что ещё закрыты
      for (const button of await view.locator(open).all()) if (await button.getAttribute('aria-expanded') !== 'true') await button.click()
      await view.waitForTimeout(600)
      const shut = await view.locator(`${open}[aria-expanded="false"]`).count()
      if (shut) throw new Error(`${width}: не раскрылось ${shut}`)
    }
    const height = await view.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y < height; y += 600) { await view.evaluate((to) => scrollTo(0, to), y); await view.waitForTimeout(40) }
    await view.evaluate(() => scrollTo(0, 0))
    await view.waitForTimeout(700)
    const { svg, log } = await view.evaluate(exportPage, name)
    if (log.length) console.log(`design:capture — ${page.id} ${width}: ${log.join(' | ')}`)
    return { svg: forFigcraft(svg), height }
  } finally { await view.close() }
}

/** Файл страницы и файл её состояний: statesOpen в pages.json — что раскрыть перед съёмкой. */
const jobs = pick(readRegistry()).filter((page) => hasFile(page) && page.route).flatMap((page) => {
  const states = fileOf(page).replace(/\.figcraft$/, '-states.figcraft')
  return [
    ...(flag('states') ? [] : [{ page, file: fileOf(page), id: page.id }]),
    ...(page.statesOpen && existsSync(states) ? [{ page, file: states, id: `${page.id}-states`, open: page.statesOpen }] : []),
  ]
})
for (const { page, file, id: title, open } of jobs) {
  const tmp = mkdtempSync(join(tmpdir(), 'design-capture-'))
  const source = join(tmp, 'source.figcraft'), out = join(tmp, 'out.figcraft')
  copyFileSync(file, source)
  const app = await session(tmp, tmp)
  try {
    await app.tool('open_file', { path: source })
    const ids = [...new Set(frames(await app.tool('inspect_document', { depth: 1, outline: true })))]
    for (const id of ids) {
      const old = await app.tool('get_node', { id, depth: 0 }), width = Math.round(old.width)
      if (only && !only.includes(width)) continue
      const { svg, height } = await shoot(page, width, `${page.name} ${width}`, open)
      const path = join(tmp, `${width}.svg`)
      writeFileSync(path, svg)
      const made = await app.run('file.import', { path, x: old.x, y: old.y })
      if (made.warnings?.length) console.log(`design:capture — ${title} ${width}: ${JSON.stringify(made.warnings).slice(0, 300)}`)
      await app.tool('select', { ids: [id] })
      await app.run('edit.delete')
      await app.tool('set_properties', { ids: [made.id], props: { name: nameOf(page, old.name, width) } })
      console.log(`design:capture — ${title} ${width}: высота ${Math.round(old.height)} → ${height}`)
    }
    await app.run('file.rename', { name: title })
    await app.tool('save_file', { path: out })
    copyFileSync(out, file)
  } catch (error) {
    console.error(`design:capture — ${title}: ${error.message}`)
    process.exitCode = 1
  } finally {
    app.close()
    rmSync(tmp, { recursive: true, force: true })
  }
}
await browser.close()
server.close()

/** Выполняется в браузере: разметка страницы превращается в SVG. */
async function exportPage(name) {
  const W = innerWidth, H = document.documentElement.scrollHeight, D = 1.5
  const defs = [], log = [], cache = new Map(), seen = new Map(); let id = 0
  const n = v => +v.toFixed(2), esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  const cx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); probe.canvas.width = probe.canvas.height = 1
  const col = c => { probe.clearRect(0, 0, 1, 1); probe.fillStyle = '#000'; probe.fillStyle = c; probe.fillRect(0, 0, 1, 1); const d = probe.getImageData(0, 0, 1, 1).data; return d[3] ? { h: '#' + [...d].slice(0, 3).map(v => v.toString(16).padStart(2, '0')).join(''), a: n(d[3] / 255) } : null }
  const fill = (c, k = 'fill') => `${k}="${c.h}"` + (c.a < 1 ? ` ${k}-opacity="${c.a}"` : '')
  const load = u => { if (!cache.has(u)) cache.set(u, (async () => { const i = new Image(); i.src = u; try { await i.decode(); return i } catch { log.push('нет картинки ' + u.slice(-40)); return null } })()); return cache.get(u) }
  const split = s => { const r = []; let d = 0, c = ''; for (const ch of s) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { r.push(c.trim()); c = '' } else c += ch } if (c.trim()) r.push(c.trim()); return r }
  const urlOf = s => (s.match(/^url\("(.+)"\)$/) || [])[1]
  const words = s => { const r = []; let d = 0, c = ''; for (const ch of s) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ' ' && !d) { if (c) r.push(c); c = '' } else c += ch } if (c) r.push(c); return r }
  const len = (v, t) => /^(max|min)\(/.test(v) ? Math[v.slice(0, 3)](...split(v.slice(4, -1)).map(q => len(q, t))) : v.endsWith('%') ? parseFloat(v) / 100 * t : parseFloat(v) || 0
  const pos1 = (v, free) => { const m = v.match(/^calc\((-?[\d.]+)% ([+-]) ([\d.]+)px\)$/); return m ? m[1] / 100 * free + (m[2] === '+' ? 1 : -1) * m[3] : len(v, free) }
  const place = (i, size, pos, w, h) => {
    const iw = i.naturalWidth || w, ih = i.naturalHeight || h; let dw = iw, dh = ih
    if (size === 'cover' || size === 'contain') { const k = Math[size === 'cover' ? 'max' : 'min'](w / iw, h / ih) * (size === 'cover' ? 1.003 : 1); dw = iw * k; dh = ih * k }
    else if (size !== 'auto') { const [a, c = 'auto'] = words(size); dw = a === 'auto' ? 0 : len(a, w); dh = c === 'auto' ? dw * ih / iw : len(c, h); if (!dw) dw = dh * iw / ih }
    const q = words(pos); return [pos1(q[0], w - dw), pos1(q[1] || '50%', h - dh), dw, dh]
  }
  const canvasFor = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * D)); c.height = Math.max(1, Math.round(h * D)); const x = c.getContext('2d'); x.scale(c.width / w, c.height / h); x.imageSmoothingQuality = 'high'; return x }
  const pattern = x => {
    const c = x.canvas, d = x.getImageData(0, 0, c.width, c.height).data; let op = true
    for (let i = 3; i < d.length; i += 4) if (d[i] < 250 && i / 4 % c.width > 0 && i / 4 % c.width < c.width - 1 && i > c.width * 4 && i < d.length - c.width * 4) { op = false; break }
    const u = op ? c.toDataURL('image/jpeg', 0.84) : c.toDataURL('image/png')
    if (seen.has(u)) return seen.get(u)
    const k = ++id; seen.set(u, `url(#p${k})`)
    defs.push(`<pattern id="p${k}" patternContentUnits="objectBoundingBox" width="1" height="1"><use xlink:href="#i${k}" transform="scale(${1 / c.width} ${1 / c.height})"/></pattern><image id="i${k}" width="${c.width}" height="${c.height}" preserveAspectRatio="none" xlink:href="${u}"/>`)
    return `url(#p${k})`
  }
  const gradient = (g, w, h) => {
    const m = g.match(/^(linear|radial)-gradient\((.*)\)$/s); if (!m) return null
    const a = split(m[2]); let ang = 180, radial = m[1] === 'radial', rp = null
    if (radial) { if (!/^(rgb|#|color|oklab|oklch)/.test(a[0])) rp = a.shift() }
    else if (/deg$|^to /.test(a[0])) { const t = a.shift(); ang = t.endsWith('deg') ? parseFloat(t) : ({ 'to top': 0, 'to right': 90, 'to bottom': 180, 'to left': 270, 'to top right': 45, 'to bottom right': 135, 'to bottom left': 225, 'to top left': 315 })[t] ?? 180 }
    const r = ang * Math.PI / 180, L = Math.abs(w * Math.sin(r)) + Math.abs(h * Math.cos(r))
    const st = a.map(s => { const q = s.match(/^(.*?)(?:\s+(-?[\d.]+)(%|px))?$/s); return { c: col(q[1]), rgb: q[1], o: q[2] == null ? null : q[3] === '%' ? q[2] / 100 : q[2] / L } })
    if (st[0].o == null) st[0].o = 0; if (st.at(-1).o == null) st.at(-1).o = 1
    for (let i = 1; i < st.length; i++) if (st[i].o == null) { let j = i; while (st[j].o == null) j++; const s0 = st[i - 1].o; for (let k = i; k < j; k++) st[k].o = s0 + (st[j].o - s0) * (k - i + 1) / (j - i + 1) }
    st.forEach((s, i) => { if (!s.c) { const nb = st[i + 1]?.c || st[i - 1]?.c; s.c = { h: nb?.h || '#000000', a: 0 } } })
    const stops = st.map(s => `<stop offset="${n(s.o)}" stop-color="${s.c.h}"${s.c.a < 1 ? ` stop-opacity="${s.c.a}"` : ''}/>`).join(''), k = ++id
    if (radial) {
      const at = (rp || '').match(/at ([\d.]+)% ([\d.]+)%/) || [0, 50, 50], X = at[1] / 100 * w, Y = at[2] / 100 * h
      const sz = (rp || '').match(/^([\d.]+)(%|px) ([\d.]+)(%|px)/); let rx = Math.max(X, w - X) * Math.SQRT2, ry = Math.max(Y, h - Y) * Math.SQRT2
      if (sz) { rx = sz[2] === '%' ? sz[1] / 100 * w : +sz[1]; ry = sz[4] === '%' ? sz[3] / 100 * h : +sz[3] } else if (/circle/.test(rp || '')) rx = ry = Math.hypot(Math.max(X, w - X), Math.max(Y, h - Y))
      return { k, f: (x, y) => defs.push(`<radialGradient id="g${k}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${n(x + X)} ${n(y + Y)}) scale(${n(rx)} ${n(ry)})">${stops}</radialGradient>`) }
    }
    const dx = Math.sin(r) * L / 2, dy = -Math.cos(r) * L / 2
    return { k, dx, dy, st, f: (x, y) => defs.push(`<linearGradient id="g${k}" gradientUnits="userSpaceOnUse" x1="${n(x + w / 2 - dx)}" y1="${n(y + h / 2 - dy)}" x2="${n(x + w / 2 + dx)}" y2="${n(y + h / 2 + dy)}">${stops}</linearGradient>`) }
  }
  const shape = (x, y, w, h, r, at) => {
    const [a, b, c, d] = r
    if (a === b && b === c && c === d) return `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${a ? ` rx="${n(a)}"` : ''} ${at}/>`
    return `<path d="M${n(x + a)} ${n(y)}H${n(x + w - b)}A${b} ${b} 0 0 1 ${n(x + w)} ${n(y + b)}V${n(y + h - c)}A${c} ${c} 0 0 1 ${n(x + w - c)} ${n(y + h)}H${n(x + d)}A${d} ${d} 0 0 1 ${n(x)} ${n(y + h - d)}V${n(y + a)}A${a} ${a} 0 0 1 ${n(x + a)} ${n(y)}Z"  ${at}/>`
  }
  const rad = (s, w, h) => { const m = Math.min(w, h) / 2; return ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].map(k => { const v = s[`border${k}Radius`].split(' ')[0]; return n(Math.min(m, v.endsWith('%') ? parseFloat(v) / 100 * w : parseFloat(v))) }) }
  const maskOf = s => { const m = s.maskImage || s.webkitMaskImage; return m && m !== 'none' ? m : null }
  async function box(s, x, y, w, h) {
    let o = ''; if (w < .3 || h < .3) return o
    const r = rad(s, w, h), bg = col(s.backgroundColor), mask = maskOf(s)
    const layers = s.backgroundImage === 'none' ? [] : split(s.backgroundImage)
    if (mask && urlOf(split(mask)[0])) {
      const i = await load(urlOf(split(mask)[0])); if (!i) return o
      const c = canvasFor(w, h); if (bg) { c.fillStyle = s.backgroundColor; c.fillRect(0, 0, w, h) }
      for (const l of layers) if (urlOf(l)) { const j = await load(urlOf(l)); if (j) c.drawImage(j, ...place(j, s.backgroundSize, s.backgroundPosition, w, h)) }
      else { const g = gradient(l, w, h); if (g?.st) { const q = c.createLinearGradient(w / 2 - g.dx, h / 2 - g.dy, w / 2 + g.dx, h / 2 + g.dy); g.st.forEach(t => q.addColorStop(Math.min(1, Math.max(0, t.o)), t.rgb)); c.fillStyle = q; c.fillRect(0, 0, w, h) } }
      // маска плиткой (рисунок звука в плеере) собирается на своём холсте
      const m = canvasFor(w, h), [mx, my, mw, mh] = place(i, s.maskSize || 'auto', s.maskPosition || '0% 0%', w, h)
      for (let X = mx; X < w; X += mw) { m.drawImage(i, X, my, mw, mh); if (s.maskRepeat !== 'repeat-x') break }
      c.globalCompositeOperation = 'destination-in'; c.drawImage(m.canvas, 0, 0, w, h)
      return shape(x, y, w, h, r, `fill="${pattern(c)}"`)
    }
    if (s.boxShadow !== 'none') for (const l of split(s.boxShadow)) {
      const c = col(l.match(/^(?:[a-z-]+\([^)]*\)|#\w+)/)?.[0] || 'transparent'), v = [...l.replace(/^[a-z-]+\([^)]*\)/, '').matchAll(/(-?[\d.]+)px/g)].map(q => +q[1]); if (!c || !v.length) continue
      if (l.includes('inset')) { if (!v[0] && v[1] && !v[2] && !v[3]) { o += shape(x, v[1] < 0 ? y + h + v[1] : y, w, Math.abs(v[1]), [0, 0, 0, 0], fill(c)); continue } if (v[3] && !v[2]) o += shape(x + v[3] / 2, y + v[3] / 2, w - v[3], h - v[3], r.map(q => Math.max(0, q - v[3] / 2)), `fill="none" ${fill(c, 'stroke')} stroke-width="${n(v[3])}"`); continue }
      const k = ++id; if (v[2]) defs.push(`<filter id="f${k}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${n(v[2] / 2)}"/></filter>`)
      if (bg && bg.a > .9 || layers.length) o += shape(x + v[0] - v[3], y + v[1] - v[3], w + 2 * v[3], h + 2 * v[3], r, fill(c) + (v[2] ? ` filter="url(#f${k})"` : ''))
    }
    if (bg) o += shape(x, y, w, h, r, fill(bg))
    const reps = split(s.backgroundRepeat), sizes = split(s.backgroundSize), poss = split(s.backgroundPosition)
    for (let i = layers.length - 1; i >= 0; i--) {
      const u = urlOf(layers[i]), sz = sizes[i % sizes.length], po = poss[i % poss.length]
      if (u) { const im = await load(u); if (!im) continue; const c = canvasFor(w, h); 
        const [px, py, dw, dh] = place(im, sz, po, w, h), rp = reps[i % reps.length], tile = sz !== 'cover' && !rp.startsWith('no-repeat')
        if (!tile || dw < 2 || dh < 2) c.drawImage(im, px, py, dw, dh)
        else for (let X = px - Math.ceil(px / dw) * dw; X < w; X += dw) for (let Y = py - Math.ceil(py / dh) * dh; Y < h; Y += dh) c.drawImage(im, X, Y, dw + .5, dh + .5)
        if (mask) { const g = gradient(split(mask)[0], w, h); if (g?.st) { const q = c.createLinearGradient(w / 2 - g.dx, h / 2 - g.dy, w / 2 + g.dx, h / 2 + g.dy); g.st.forEach(t => q.addColorStop(Math.min(1, Math.max(0, t.o)), `rgba(0,0,0,${t.c.a})`)); c.globalCompositeOperation = 'destination-in'; c.fillStyle = q; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over' } }
        o += shape(x, y, w, h, r, `id="Фото" fill="${pattern(c)}"`) }
      else if (!/^(auto|cover|contain|100%|100% 100%)$/.test(sz)) {
        const [px, py, dw, dh] = place({ naturalWidth: w, naturalHeight: h }, sz.includes(' ') ? sz : sz + ' 100%', po, w, h); if (dw < .3 || dh < .3) continue
        const g = gradient(layers[i], dw, dh); if (g) { g.f(x + px, y + py); o += shape(x + px, y + py, Math.min(dw, w), Math.min(dh, h), [0, 0, 0, 0], `fill="url(#g${g.k})"`) }
      } else { const g = gradient(layers[i], w, h); if (g) { g.f(x, y); o += shape(x, y, w, h, r, `fill="url(#g${g.k})"`) } else log.push('фон ' + layers[i].slice(0, 40)) }
    }
    const bw = ['Top', 'Right', 'Bottom', 'Left'].map(k => s[`border${k}Style`] === 'none' ? 0 : parseFloat(s[`border${k}Width`])), bc = ['Top', 'Right', 'Bottom', 'Left'].map(k => col(s[`border${k}Color`]))
    if (bw[0] && bw.every(v => v === bw[0]) && bc[0]) o += shape(x + bw[0] / 2, y + bw[0] / 2, w - bw[0], h - bw[0], r.map(q => Math.max(0, q - bw[0] / 2)), `fill="none" ${fill(bc[0], 'stroke')} stroke-width="${n(bw[0])}"`)
    else [[x, y, w, bw[0]], [x + w - bw[1], y, bw[1], h], [x, y + h - bw[2], w, bw[2]], [x, y, bw[3], h]].forEach((q, i) => { if (bw[i] && bc[i]) o += shape(...q, [0, 0, 0, 0], fill(bc[i])) })
    const ow = parseFloat(s.outlineWidth), oc = col(s.outlineColor)
    if (s.outlineStyle === 'solid' && ow && oc) { const q = parseFloat(s.outlineOffset) + ow / 2; o += shape(x - q, y - q, w + 2 * q, h + 2 * q, r.map(v => Math.max(0, v ? v + q : 0)), `fill="none" ${fill(oc, 'stroke')} stroke-width="${n(ow)}"`) }
    return o
  }
  const font = s => { cx.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; const m = cx.measureText('x'); return [m.fontBoundingBoxAscent, m.fontBoundingBoxDescent] }
  const textOut = (lines, s, name) => {
    const c = col(s.color); if (!c || !lines.length) return ''
    const ls = parseFloat(s.letterSpacing)
    return `<text id="${esc(name.slice(0, 40))}" ${fill(c)} xml:space="preserve" font-family="${esc(s.fontFamily.split(',')[0].replace(/["']/g, ''))}" font-size="${n(parseFloat(s.fontSize))}" font-weight="${s.fontWeight}"${s.fontStyle === 'italic' ? ' font-style="italic"' : ''}${ls ? ` letter-spacing="${n(ls)}"` : ''}${s.textDecorationLine.includes('underline') ? ' text-decoration="underline"' : ''}>${lines.map(l => `<tspan x="${n(l.x)}" y="${n(l.y)}">${esc(l.t)}</tspan>`).join('')}</text>`
  }
  const range = document.createRange()
  function text(node, s) {
    const raw = node.data; if (!raw.trim()) return ''
    const [as, de] = font(s), lines = []; let cur = null
    for (let i = 0; i < raw.length; i++) {
      range.setStart(node, i); range.setEnd(node, i + 1); const q = [...range.getClientRects()].find(v => v.width > 0) ; if (!q) continue
      let ch = raw[i]; if (/\s/.test(ch) && ch !== '\u00a0') ch = ' '
      if (!cur || Math.abs(q.top - cur.top) > q.height * .5) { if (ch === ' ') continue; cur = { top: q.top, x: q.left, y: q.top + scrollY + q.height * as / (as + de), t: '' }; lines.push(cur) }
      cur.t += ch
    }
    const up = s.textTransform; lines.forEach(l => { l.t = l.t.trimEnd(); if (up === 'uppercase') l.t = l.t.toUpperCase(); if (up === 'lowercase') l.t = l.t.toLowerCase() })
    if (s.webkitLineClamp !== 'none') return textOut(lines.slice(0, +s.webkitLineClamp), s, raw.trim())
    return textOut(lines, s, raw.trim().replace(/\s+/g, ' '))
  }
  function icon(el) {
    const m = el.getScreenCTM(); if (!m) return ''
    const c = el.cloneNode(true), A = [el, ...el.querySelectorAll('*')], B = [c, ...c.querySelectorAll('*')]
    B.forEach((q, i) => { const s = getComputedStyle(A[i]); if (i && A[i].closest('defs,mask,clipPath,linearGradient')) return; const f = col(s.fill), k = col(s.stroke)
      for (const t of ['class', 'style', 'data-node']) q.removeAttribute(t); if (!i) return
      if (!s.fill.startsWith('url')) { q.setAttribute('fill', f ? f.h : 'none'); if (f?.a < 1) q.setAttribute('fill-opacity', f.a) }
      if (!s.stroke.startsWith('url')) { if (k) { q.setAttribute('stroke', k.h); q.setAttribute('stroke-width', parseFloat(s.strokeWidth)); if (k.a < 1) q.setAttribute('stroke-opacity', k.a) } else q.removeAttribute('stroke') }
      if (+s.opacity < 1) q.setAttribute('opacity', s.opacity) })
    let h = [...c.childNodes].map(q => new XMLSerializer().serializeToString(q)).join('').replace(/ xmlns="[^"]+"/g, '')
    const k = ++id; h = h.replace(/\bid="([^"]+)"/g, `id="$1-${k}"`).replace(/url\((?:&quot;|")?#([^)"&]+)(?:&quot;|")?\)/g, `url(#$1-${k})`)
    return `<g id="Иконка" transform="matrix(${[m.a, m.b, m.c, m.d, m.e + scrollX, m.f + scrollY].map(v => +v.toFixed(4)).join(' ')})">${h}</g>`
  }
  async function pseudo(el, w) {
    const s = getComputedStyle(el, w); if (s.content === 'none' || s.content === 'normal' || s.display === 'none' || +s.opacity === 0 || s.position !== 'absolute' && s.position !== 'fixed') return ''
    const q = el.getBoundingClientRect(), W2 = parseFloat(s.width), H2 = parseFloat(s.height); if (!W2 || !H2) return ''
    let X = q.left + (parseFloat(s.left) || 0) + el.clientLeft, Y = q.top + scrollY + (parseFloat(s.top) || 0) + el.clientTop
    if (s.transform !== 'none') { const m = new DOMMatrix(s.transform); X += m.e + W2 / 2 * (1 - m.a); Y += m.f + H2 / 2 * (1 - m.d); if (!m.a || !m.d) return '' }
    const o = await box(s, X, Y, W2, H2); return o && +s.opacity < 1 ? `<g opacity="${s.opacity}">${o}</g>` : o
  }
  async function walk(el, clip) {
    const s0 = getComputedStyle(el), m0 = s0.transform
    if (m0 !== 'none' && !(el instanceof SVGElement) && el.offsetWidth) {
      const m = new DOMMatrix(m0)
      if (Math.abs(m.b) > .01 || m.a < 0 || m.d < 0) {
        const keep = el.getAttribute('style'), [ox, oy] = s0.transformOrigin.split(' ').map(parseFloat)
        el.style.setProperty('transition', 'none', 'important'); el.style.setProperty('transform', 'none', 'important')
        const q = el.getBoundingClientRect(), X = q.left + ox, Y = q.top + scrollY + oy, o = await walk(el, clip)
        keep == null ? el.removeAttribute('style') : el.setAttribute('style', keep)
        const e = X + m.e - m.a * X - m.c * Y, f = Y + m.f - m.b * X - m.d * Y
        return o && `<g transform="matrix(${[m.a, m.b, m.c, m.d, e, f].map(v => +v.toFixed(3)).join(' ')})">${o}</g>`
      }
    }
    const s = getComputedStyle(el); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0 || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE'].includes(el.tagName)) return ''
    const q = el.getBoundingClientRect(), x = q.left, y = q.top + scrollY
    if (q.width > 0 && (q.right <= clip[0] || q.left >= clip[2]) && s.display !== 'contents') return ''
    if (q.width === 1 && q.height === 1 || /inset\(50%/.test(s.clipPath)) return ''
    if (el instanceof SVGSVGElement) return q.width ? icon(el) : ''
    let o = s.display === 'contents' ? '' : await box(s, x, y, q.width, q.height)
    o = await pseudo(el, '::before') + ''  ? o + await pseudo(el, '::before') : o
    if (el.tagName === 'IMG' && q.width) { const i = await load(el.currentSrc || el.src); if (i) { const c = canvasFor(q.width, q.height), f = s.objectFit; c.drawImage(i, ...place(i, f === 'cover' || f === 'contain' ? f : '100% 100%', s.objectPosition, q.width, q.height)); o += shape(x, y, q.width, q.height, rad(s, q.width, q.height), `id="Фото" fill="${pattern(c)}"`) } }
    if (el.tagName === 'VIDEO') { log.push('видео'); if (el.poster) { const i = await load(el.poster); if (i) { const c = canvasFor(q.width, q.height); c.drawImage(i, ...place(i, 'cover', s.objectPosition, q.width, q.height)); o += shape(x, y, q.width, q.height, rad(s, q.width, q.height), `id="Фото" fill="${pattern(c)}"`) } } }
    if (el.type === 'range' && !maskOf(s)) o += `<circle cx="${n(x + 7 + (q.width - 14) * (el.value - el.min) / (el.max - el.min))}" cy="${n(y + q.height / 2)}" r="7" fill="#5A5A36"/>`
    if (/^(INPUT|TEXTAREA)$/.test(el.tagName) && !['checkbox', 'radio', 'hidden', 'range'].includes(el.type)) { const t = el.value || el.placeholder; if (t) { const ps = el.value ? s : getComputedStyle(el, '::placeholder'), [as, de] = font(s), lh = parseFloat(s.lineHeight) || (as + de), y0 = el.tagName === 'TEXTAREA' ? y + parseFloat(s.paddingTop) + parseFloat(s.borderTopWidth) : y + (q.height - lh) / 2
      const words = t.split(' '), ls = ['']; const mw = q.width - 2 * parseFloat(s.paddingLeft); for (const v of words) { const z = (ls.at(-1) + ' ' + v).trim(); if (cx.measureText(z).width > mw && ls.at(-1)) ls.push(v); else ls[ls.length - 1] = z }
      o += textOut(ls.map((v, i) => ({ x: x + parseFloat(s.paddingLeft) + parseFloat(s.borderLeftWidth), y: y0 + lh * i + (lh - as - de) / 2 + as, t: v })), { fontFamily: s.fontFamily, fontSize: s.fontSize, fontWeight: s.fontWeight, fontStyle: s.fontStyle, letterSpacing: s.letterSpacing, textDecorationLine: 'none', color: ps.color }, t) } }
    const hides = /hidden|clip|auto|scroll/.test(s.overflowX + s.overflowY) && s.display !== 'contents' && el !== document.body
    const c2 = hides ? [Math.max(clip[0], q.left), 0, Math.min(clip[2], q.right)] : clip
    if (s.display === 'list-item' && s.listStyleType === 'disc') { const [as] = font(s), fs = parseFloat(s.fontSize), lh = parseFloat(s.lineHeight) || fs * 1.2, c = col(s.color); if (c) o += `<circle cx="${n(x + parseFloat(s.paddingLeft) - fs * .75)}" cy="${n(y + parseFloat(s.paddingTop) + lh / 2 + as * .05)}" r="${n(fs * .17)}" ${fill(c)}/>` }
    const kids = [...el.childNodes].map((k, i) => { if (k.nodeType !== 1) return { k, i, z: 0 }; const t = getComputedStyle(k); const p = t.position !== 'static' || t.transform !== 'none' || +t.opacity < 1, zi = parseInt(t.zIndex); return { k, i, z: isNaN(zi) ? (p ? .5 : 0) : zi } }).sort((a, b) => a.z - b.z || a.i - b.i)
    let ch = ''; for (const { k } of kids) ch += k.nodeType === 3 ? text(k, s) : k.nodeType === 1 ? await walk(k, c2) : ''
    if (hides && ch && el.scrollWidth + el.scrollHeight > el.clientWidth + el.clientHeight + 4 || hides && ch && rad(s, q.width, q.height)[0] && el.querySelector('img,[class*="url("]')) { const k = ++id; defs.push(`<clipPath id="c${k}">${shape(x, y, q.width, q.height, rad(s, q.width, q.height), '')}</clipPath>`); ch = `<g clip-path="url(#c${k})">${ch}</g>` }
    o += ch + await pseudo(el, '::after'); if (!o) return ''
    const t = (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)
    const nm = el.tagName === 'A' ? 'Ссылка: ' + t : el.tagName === 'BUTTON' ? 'Кнопка: ' + t : el.tagName === 'FOOTER' ? 'Подвал' : el.tagName === 'HEADER' ? 'Шапка' : el.tagName === 'SECTION' || el.parentElement?.tagName === 'MAIN' ? 'Блок: ' + (el.querySelector('h1,h2,h3')?.textContent || t).trim().replace(/\s+/g, ' ').slice(0, 40) : ''
    const op = +s.opacity < 1 ? ` opacity="${s.opacity}"` : ''
    return nm || op || o.split('<').length > 4 ? `<g${nm ? ` id="${esc(nm)}"` : ''}${op}>${o}</g>` : o
  }
  const bg = col(getComputedStyle(document.body).backgroundColor) || { h: '#fbf8f1', a: 1 }, body = await walk(document.body, [0, 0, W])
  const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><title>${name}</title><g id="${name}" clip-path="url(#frame)"><rect width="${W}" height="${H}" ${fill(bg)}/>${body}</g><defs><clipPath id="frame"><rect width="${W}" height="${H}"/></clipPath>${defs.join('')}</defs></svg>`
  const bad = new DOMParser().parseFromString(svg, 'image/svg+xml').querySelector('parsererror'); if (bad) log.push('XML: ' + bad.textContent.slice(0, 200))
  return { svg, log: [...new Set(log)] }
}

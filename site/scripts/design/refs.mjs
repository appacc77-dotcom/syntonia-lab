#!/usr/bin/env node
/**
 * design:refs — эталонные картинки из файла FigCraft, 1 px макета = 1 px картинки.
 *
 *   npm run design:refs -- --pages booking
 *
 * Каждая рамка верхнего уровня на первой странице файла — одна ширина. Ширина берётся из размера
 * рамки, а не из названия. Картинки: design/<страница>/reference/<ширина>.webp, без потерь.
 * Общий лист со всеми ширинами: design/<страница>/preview.jpg.
 *
 * Нужна программа FigCraft 0.21+. Путь: переменная FIGCRAFT_CLI, иначе /Applications, иначе PATH.
 * В системе должны стоять шрифты из design/fonts, иначе текст выгрузится другим шрифтом.
 */
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import sharp from 'sharp'
import { frames, session } from './figcraft.mjs'
import { dirOf, fileOf, hasFile, pick, readRegistry, refOf, sha, writeRegistry } from './lib.mjs'

/** Предел стороны картинки у FigCraft: длинные страницы выгружаются частями и склеиваются. */
const LIMIT = 16384
const PART = 8000

const registry = readRegistry()
for (const page of pick(registry)) {
  if (!hasFile(page)) { console.log(`design:refs — ${page.id}: файла FigCraft ещё нет, пропуск`); continue }
  const tmp = mkdtempSync(join(tmpdir(), 'design-'))
  const app = await session(dirname(fileOf(page)), tmp)
  try {
    await app.tool('open_file', { path: fileOf(page) })
    const missing = (await app.run('text.missingFonts')).families
    if (missing.length) throw new Error(`не установлены шрифты: ${missing.map((f) => f.family).join(', ')} (лежат в design/fonts)`)
    const doc = await app.tool('inspect_document', { depth: 1, outline: true })
    const ids = [...new Set(frames(doc))]
    mkdirSync(join(dirOf(page), 'reference'), { recursive: true })
    const made = []
    for (const id of ids) {
      const { width, height, name } = await app.tool('get_node', { id, depth: 0 })
      const W = Math.round(width), H = Math.round(height)
      if (made.some((m) => m.W === W)) throw new Error(`две рамки шириной ${W} px, вторая: «${name}»`)
      const parts = []
      if (H <= LIMIT) {
        const path = join(tmp, `${W}.png`)
        await app.tool('export', { ids: [id], format: 'png', scale: 1, path })
        parts.push({ input: path, left: 0, top: 0 })
      } else {
        // страница целиком сдвигается внутри окна-рамки: собственные размеры и привязки не меняются
        const win = (await app.tool('create_node', { type: 'FRAME', x: 100000, y: 0, width: W, height: PART, props: { clip: true, fills: [] } })).id
        await app.run('node.reparent', { ids: [id], parent: win })
        for (let y = 0; y < H; y += PART) {
          const path = join(tmp, `${W}-${y}.png`)
          await app.tool('set_properties', { ids: [win], props: { height: Math.min(PART, H - y) } })
          await app.tool('set_properties', { ids: [id], props: { x: 0, y: -y } })
          await app.tool('export', { ids: [win], format: 'png', scale: 1, path })
          parts.push({ input: path, left: 0, top: y })
        }
      }
      const sheet = await sharp({ create: { width: W, height: H, channels: 3, background: '#fff' }, limitInputPixels: false }).composite(parts).png({ compressionLevel: 1 }).toBuffer()
      // WebP ограничен 16383 px: более длинный эталон хранится частями <ширина>-2.webp и далее
      const target = refOf(page, W)
      for (const old of readdirSync(dirname(target))) if (old === `${W}.webp` || new RegExp(`^${W}-\\d+\\.webp$`).test(old)) rmSync(join(dirname(target), old))
      for (let y = 0, n = 1; y < H; y += PART * 2, n++) {
        await sharp(sheet, { limitInputPixels: false }).extract({ left: 0, top: y, width: W, height: Math.min(PART * 2, H - y) })
          .webp({ lossless: true, effort: 4 }).toFile(n === 1 ? target : target.replace('.webp', `-${n}.webp`))
      }
      made.push({ W, H, name, sheet })
      console.log(`design:refs — ${page.id} ${W}×${H} «${name}»`)
    }
    // снимки ширин, которых в файле больше нет, удаляются
    for (const old of readdirSync(join(dirOf(page), 'reference'))) if (!made.some((m) => m.W === parseInt(old, 10))) rmSync(join(dirOf(page), 'reference', old))
    let x = 24
    const cells = []
    for (const m of made) {
      const w = Math.round(m.W * 0.22)
      const small = await sharp(m.sheet, { limitInputPixels: false }).resize({ width: w }).toBuffer()
      const h = Math.min((await sharp(small).metadata()).height, 1100)
      cells.push({ input: await sharp(small).extract({ left: 0, top: 0, width: w, height: h }).toBuffer(), left: x, top: 24, h })
      x += w + 24
    }
    await sharp({ create: { width: x, height: Math.max(...cells.map((c) => c.h)) + 48, channels: 3, background: '#e8e4dc' } })
      .composite(cells.map(({ h, ...c }) => c)).jpeg({ quality: 82 }).toFile(join(dirOf(page), 'preview.jpg'))
    page.source = sha(fileOf(page))
    page.frames = made.map((m) => ({ width: m.W, height: m.H, name: m.name }))
    if (page.status === 'ждём макет') page.status = 'макет получен'
    writeRegistry(registry)
  } catch (error) {
    console.error(`design:refs — ${page.id}: ${error.message}`)
    process.exitCode = 1
  } finally {
    app.close()
    rmSync(tmp, { recursive: true, force: true })
  }
}
execFileSync(process.execPath, [new URL('./index.mjs', import.meta.url).pathname], { stdio: 'inherit' })

#!/usr/bin/env node
/**
 * design:new — раздел для макета новой страницы.
 *   npm run design:new -- --id payment --name "Оплата" [--route payment.html] [--file ~/Desktop/Оплата.figcraft]
 */
import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { arg, dirOf, fileOf, readRegistry, writeRegistry } from './lib.mjs'

const id = arg('id'), name = arg('name'), from = arg('file')
const registry = readRegistry()
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id ?? '') || !name) { console.error('design:new: нужны --id латиницей через дефис и --name "Название"'); process.exit(1) }
if (registry.pages.some((p) => p.id === id)) { console.error(`design:new: страница «${id}» уже есть`); process.exit(1) }
if (from && !existsSync(from)) { console.error(`design:new: нет файла ${from}`); process.exit(1) }
const page = { id, name, route: arg('route') || null, status: 'ждём макет' }
registry.pages.push(page)
mkdirSync(dirOf(page), { recursive: true })
if (from) copyFileSync(from, fileOf(page))
writeRegistry(registry)
execFileSync(process.execPath, [new URL(from ? './refs.mjs' : './index.mjs', import.meta.url).pathname, ...(from ? ['--pages', id] : [])], { stdio: 'inherit' })

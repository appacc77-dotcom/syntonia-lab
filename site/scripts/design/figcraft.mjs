/** Сеанс FigCraft для команд design:*. Путь: FIGCRAFT_CLI, иначе /Applications, иначе PATH. */
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createInterface } from 'node:readline'

const MAC = '/Applications/FigCraft.app/Contents/MacOS/figcraft-cli'
const CLI = process.env.FIGCRAFT_CLI || (existsSync(MAC) ? MAC : 'figcraft-cli')

/** Сеанс FigCraft без окна. Исходный файл не сохраняется, правки живут только в памяти. */
export async function session(root, out) {
  const child = spawn(CLI, ['mcp', '--headless', '--automation-read-root', root, '--automation-write-root', out], { stdio: ['pipe', 'pipe', 'ignore'] })
  const waiting = new Map()
  let id = 0
  createInterface({ input: child.stdout }).on('line', (line) => {
    let message
    try { message = JSON.parse(line) } catch { return }
    const w = waiting.get(message.id)
    if (!w) return
    waiting.delete(message.id)
    message.error ? w.reject(new Error(message.error.message)) : w.resolve(message.result)
  })
  const fail = (error) => { for (const w of waiting.values()) w.reject(error); waiting.clear() }
  child.on('error', () => fail(new Error(`не запускается ${CLI}: задайте FIGCRAFT_CLI`)))
  child.on('exit', () => fail(new Error('FigCraft закрылся раньше времени')))
  const rpc = (method, params) => new Promise((ok, no) => {
    waiting.set(++id, { resolve: ok, reject: no })
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n')
  })
  await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'syntonia-design', version: '1' } })
  child.stdin.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\n')
  const tool = async (name, args = {}) => {
    const r = await rpc('tools/call', { name, arguments: args })
    const text = r.content?.find((c) => c.type === 'text')?.text ?? ''
    if (r.isError) throw new Error(text.slice(0, 400))
    if (r.structuredContent) return r.structuredContent
    try { return JSON.parse(text) } catch { return text }
  }
  return { tool, run: (command, params = {}) => tool('run_command', { command, params }), close: () => child.kill() }
}

/** Номера рамок верхнего уровня. */
export const frames = (node) => {
  if (Array.isArray(node)) return node.flatMap(frames)
  if (!node || typeof node !== 'object') return []
  if (node.type === 'FRAME') return [node.id]
  return Object.values(node).flatMap(frames)
}

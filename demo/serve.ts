/**
 * Serves the demo as it was built last, in the way in which GitHub Pages will do it: finished files below `/demo/`, no
 * server that answers forms, and a page of the website for everything that is missing.
 *
 * Usage: `node demo/serve.ts [port]`
 *
 * @module
 */
import { createReadStream, statSync } from 'node:fs'
import { createServer, type ServerResponse } from 'node:http'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * Address below which the demo stands.
 */
const BASE = '/demo/'

/**
 * Folder with the built demo.
 */
const FOLDER = fileURLToPath(new URL('.output/public', import.meta.url))

/**
 * Port on which the demo is served.
 */
const port = Number(process.argv[2] ?? 4381)

/**
 * Types of the files by their endings.
 */
const TYPES: Record<string, string> = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
}

/**
 * Finds out what stands in a place of the folder.
 *
 * @param path - Path inside the folder.
 * @returns Whether it is a file, a folder or nothing.
 */
function look(path: string): 'file' | 'folder' | undefined {
  const entry = statSync(join(FOLDER, path), { throwIfNoEntry: false })
  if (!entry) return undefined
  return entry.isDirectory() ? 'folder' : 'file'
}

/**
 * Answers with a file, or without content if the demo is not built.
 *
 * @param response - Answer to the browser.
 * @param path - Path inside the folder.
 * @param status - Status of the answer.
 */
function send(response: ServerResponse, path: string, status = 200): void {
  if (look(path)) {
    const type = TYPES[extname(path)] ?? 'application/octet-stream'
    response.writeHead(status, { 'Content-Type': type })
    createReadStream(join(FOLDER, path)).pipe(response)
  } else end(response, 404)
}

/**
 * Answers without content.
 *
 * @param response - Answer to the browser.
 * @param status - Status of the answer.
 * @param headers - What the browser has to know.
 */
function end(response: ServerResponse, status: number, headers: Record<string, string> = {}): void {
  response.writeHead(status, headers).end()
}

createServer((request, response) => {
  const { pathname, search } = new URL(request.url!, `http://${request.headers.host}`)
  if (request.method !== 'GET' && request.method !== 'HEAD') return end(response, 405)
  if (!pathname.startsWith(BASE)) return end(response, 302, { Location: BASE })
  const path = decodeURIComponent(pathname.slice(BASE.length))
  if (path === '' || path.endsWith('/')) {
    const page = `${path}index.html`
    return look(page) ? send(response, page) : send(response, '404.html', 404)
  }
  const found = look(path)
  if (found === 'folder') return end(response, 301, { Location: `${pathname}/${search}` })
  return found ? send(response, path) : send(response, '404.html', 404)
}).listen(port, () => console.log(`The demo stands at http://localhost:${port}${BASE}`))

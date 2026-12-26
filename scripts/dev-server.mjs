/**
 * Local server that mimics Vercel: static files, the headers of vercel.json and the functions of api/.
 * Usage: npm run dev, then open http://localhost:3000
 */
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'

const PORT = Number(process.env.PORT ?? 3000)
const API_ROUTES = { '/api/chat': '../api/chat.js', '/api/contact': '../api/contact.js' }
const CONTENT_TYPES = {
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript',
  '.pdf': 'application/pdf',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
}
const PUBLIC_PATH = /^\/(index\.html|mentions-legales\.html|robots\.txt|(assets|css|js)\/.+)$/

const vercelConfig = JSON.parse(await readFile('vercel.json', 'utf8'))

/**
 * Runs an API function with the helpers Vercel adds to requests and responses.
 * @param {string} modulePath Path of the function module.
 * @param {import('node:http').IncomingMessage} request Incoming request.
 * @param {import('node:http').ServerResponse} response Outgoing response.
 * @returns {Promise<void>} Resolves once the response is sent.
 */
async function runApiFunction(modulePath, request, response) {
  const chunks = await Array.fromAsync(request)
  request.body = chunks.length > 0 ? JSON.parse(Buffer.concat(chunks).toString()) : undefined
  response.status = (statusCode) => Object.assign(response, { statusCode })
  response.json = (data) => response.setHeader('Content-Type', 'application/json').end(JSON.stringify(data))
  const { default: handler } = await import(modulePath)
  await handler(request, response)
}

/**
 * Sends a public file of the site.
 * @param {string} pathname Requested path.
 * @param {import('node:http').ServerResponse} response Outgoing response.
 * @returns {Promise<void>} Resolves once the response is sent.
 */
async function sendFile(pathname, response) {
  const path = normalize(pathname === '/' ? '/index.html' : pathname)
  if (!PUBLIC_PATH.test(path)) throw new Error(`Not a public file: ${path}`)
  const content = await readFile(join(process.cwd(), path))
  response.setHeader('Content-Type', CONTENT_TYPES[extname(path)] ?? 'application/octet-stream')
  response.end(content)
}

/**
 * Routes a request to an API function or a file.
 * @param {import('node:http').IncomingMessage} request Incoming request.
 * @param {import('node:http').ServerResponse} response Outgoing response.
 * @returns {Promise<void>} Resolves once the response is sent.
 */
async function handleRequest(request, response) {
  vercelConfig.headers[0].headers.forEach(({ key, value }) => response.setHeader(key, value))
  try {
    const { pathname } = new URL(request.url, 'http://localhost')
    const apiModule = API_ROUTES[pathname]
    await (apiModule ? runApiFunction(apiModule, request, response) : sendFile(decodeURIComponent(pathname), response))
  } catch (error) {
    response.statusCode = error instanceof SyntaxError ? 400 : 404
    response.end()
  }
}

createServer(handleRequest).listen(PORT, 'localhost', () => console.log(`Site disponible sur http://localhost:${PORT}`))

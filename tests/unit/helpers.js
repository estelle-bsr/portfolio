import { vi } from 'vitest'

/**
 * Builds a request as Vercel would pass it, sent from the site itself by default.
 * @param {object} body Parsed JSON body.
 * @param {object} overrides Request properties to replace.
 * @returns {object} Fake request.
 */
export function createRequest(body, overrides = {}) {
  const headers = { origin: 'https://site.test', host: 'site.test', 'x-forwarded-for': crypto.randomUUID() }
  return { method: 'POST', headers, body, ...overrides }
}

/**
 * Builds a response that remembers its status and JSON.
 * @returns {object} Fake response with statusCode and data.
 */
export function createResponse() {
  const response = { setHeader: vi.fn() }
  response.status = (statusCode) => Object.assign(response, { statusCode })
  response.json = (data) => Object.assign(response, { data })
  return response
}

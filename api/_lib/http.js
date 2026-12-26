import { createRateLimiter } from './rate-limit.js'

/**
 * Tells whether a request comes from a page of this site.
 * @param {object} request Incoming request.
 * @returns {boolean} True when the Origin header matches the requested host.
 */
function isSameOrigin(request) {
  const { origin, host } = request.headers
  if (!origin || !URL.canParse(origin)) return false
  return new URL(origin).host === host
}

/**
 * Reads the visitor address set by the Vercel proxy.
 * @param {object} request Incoming request.
 * @returns {string} IP address, or "unknown" when the header is missing.
 */
function clientAddress(request) {
  const forwarded = request.headers['x-forwarded-for'] ?? ''
  return forwarded.split(',')[0].trim() || 'unknown'
}

/**
 * Wraps an endpoint with the checks shared by every form of the site: POST only, same origin, rate limit.
 * @param {{ maxRequests: number, windowMs: number }} limits Requests allowed per visitor during the window.
 * @param {(request: object, response: object) => Promise<void>} handle Endpoint logic.
 * @returns {(request: object, response: object) => Promise<void>} Vercel function.
 */
export function createPostHandler(limits, handle) {
  const isAllowed = createRateLimiter(limits)

  return async (request, response) => {
    if (request.method !== 'POST') {
      response.setHeader('Allow', 'POST')
      return response.status(405).json({ error: 'method_not_allowed' })
    }
    if (!isSameOrigin(request)) return response.status(403).json({ error: 'forbidden_origin' })
    if (!isAllowed(clientAddress(request))) return response.status(429).json({ error: 'too_many_requests' })

    try {
      return await handle(request, response)
    } catch (error) {
      console.error('Unexpected API error:', error)
      return response.status(500).json({ error: 'server_error' })
    }
  }
}

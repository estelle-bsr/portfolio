import { describe, expect, it, vi } from 'vitest'
import { createPostHandler } from '../../api/_lib/http.js'
import { createRateLimiter } from '../../api/_lib/rate-limit.js'
import { createRequest, createResponse } from './helpers.js'

const LIMITS = { maxRequests: 2, windowMs: 1000 }

describe('createRateLimiter', () => {
  it('blocks a visitor over the limit, without affecting the others', () => {
    const isAllowed = createRateLimiter(LIMITS, () => 0)
    expect([isAllowed('first'), isAllowed('first'), isAllowed('first')]).toEqual([true, true, false])
    expect(isAllowed('second')).toBe(true)
  })

  it('allows the visitor again once the window has passed', () => {
    let time = 0
    const isAllowed = createRateLimiter(LIMITS, () => time)
    isAllowed('visitor')
    isAllowed('visitor')
    time = LIMITS.windowMs
    expect(isAllowed('visitor')).toBe(true)
  })
})

describe('createPostHandler', () => {
  /**
   * Endpoint that always succeeds.
   * @param {object} _request Unused request.
   * @param {object} response Fake response.
   * @returns {Promise<object>} Response with a success status.
   */
  const succeed = async (_request, response) => response.status(200).json({ success: true })

  it.each([
    ['another method', { method: 'GET' }, 405],
    ['another site', { headers: { origin: 'https://evil.test', host: 'site.test' } }, 403],
    ['a missing origin', { headers: { host: 'site.test' } }, 403],
    ['a valid request', {}, 200],
  ])('answers to %s', async (_label, overrides, expectedStatus) => {
    const response = createResponse()
    await createPostHandler(LIMITS, succeed)(createRequest({}, overrides), response)
    expect(response.statusCode).toBe(expectedStatus)
  })

  it('answers 429 over the limit', async () => {
    const handler = createPostHandler({ maxRequests: 1, windowMs: 1000 }, succeed)
    const request = createRequest({})
    await handler(request, createResponse())
    const response = createResponse()
    await handler(request, response)
    expect(response.statusCode).toBe(429)
  })

  it('hides the details of unexpected errors', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const response = createResponse()
    /**
     * Endpoint that always fails.
     * @returns {Promise<never>} Rejected promise.
     */
    const fail = async () => Promise.reject(new Error('secret detail'))
    await createPostHandler(LIMITS, fail)(createRequest({}), response)
    expect(response).toMatchObject({ statusCode: 500, data: { error: 'server_error' } })
  })
})

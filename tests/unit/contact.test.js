import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderContactEmail } from '../../api/_lib/email.js'
import handler from '../../api/contact.js'
import { createRequest, createResponse } from './helpers.js'

const VALID_FORM = { name: 'Ada', email: 'ada@example.com', message: 'Bonjour', captchaToken: 'token' }

/**
 * Submits a form to the function.
 * @param {object} form Form fields.
 * @returns {Promise<object>} Recorded response.
 */
async function submit(form) {
  const response = createResponse()
  await handler(createRequest(form), response)
  return response
}

/**
 * Replaces hCaptcha and Brevo.
 * @param {boolean} isCaptchaValid hCaptcha verdict.
 * @param {boolean} isEmailAccepted Brevo verdict.
 * @returns {import('vitest').Mock} Fake fetch.
 */
function mockServices(isCaptchaValid, isEmailAccepted) {
  const fetchMock = vi.fn(async (url) =>
    url.includes('hcaptcha')
      ? Response.json({ success: isCaptchaValid, 'error-codes': isCaptchaValid ? undefined : ['invalid-input-secret'] })
      : Response.json({ code: 'unauthorized' }, { status: isEmailAccepted ? 201 : 401 }),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('contact function', () => {
  beforeEach(() => {
    vi.stubEnv('HCAPTCHA_SECRET_KEY', 'captcha-secret')
    vi.stubEnv('BREVO_API_KEY', 'brevo-key')
  })
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('sends the email, with the visitor as reply address', async () => {
    const fetchMock = mockServices(true, true)
    expect(await submit(VALID_FORM)).toMatchObject({ statusCode: 200, data: { success: true } })
    const email = JSON.parse(fetchMock.mock.calls[1][1].body)
    expect(email.replyTo).toEqual({ name: 'Ada', email: 'ada@example.com' })
  })

  it.each([
    ['a missing body', undefined],
    ['a missing name', { ...VALID_FORM, name: ' ' }],
    ['an invalid email', { ...VALID_FORM, email: 'ada' }],
    ['a field that is not text', { ...VALID_FORM, message: { text: 'Bonjour' } }],
    ['a message that is too long', { ...VALID_FORM, message: 'a'.repeat(5001) }],
    ['a missing captcha', { ...VALID_FORM, captchaToken: '' }],
  ])('rejects %s without calling any service', async (_label, form) => {
    const fetchMock = mockServices(true, true)
    expect(await submit(form)).toMatchObject({ statusCode: 400, data: { error: 'invalid_form' } })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('silently ignores robots that fill the hidden field', async () => {
    const fetchMock = mockServices(true, true)
    expect((await submit({ ...VALID_FORM, website: 'https://spam.test' })).statusCode).toBe(200)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('sends nothing when the captcha is refused', async () => {
    const log = vi.spyOn(console, 'warn').mockReturnValue()
    const fetchMock = mockServices(false, true)
    expect((await submit(VALID_FORM)).statusCode).toBe(400)
    expect(log).toHaveBeenCalledWith(expect.any(String), ['invalid-input-secret'])
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('reports a Brevo failure', async () => {
    const log = vi.spyOn(console, 'error').mockReturnValue()
    mockServices(true, false)
    expect((await submit(VALID_FORM)).statusCode).toBe(502)
    expect(log).toHaveBeenCalledWith(expect.stringContaining('401'), expect.stringContaining('unauthorized'))
  })
})

describe('renderContactEmail', () => {
  it('escapes the HTML typed by the visitor', () => {
    const html = renderContactEmail({ ...VALID_FORM, name: '<b>"A"</b>', message: '<a href="https://evil.test">x</a>' })
    expect(html).toContain('&lt;b&gt;&quot;A&quot;&lt;/b&gt;')
    expect(html).not.toContain('<a href="https://evil.test">')
  })

  it('does not interpret placeholders typed by the visitor', () => {
    expect(renderContactEmail({ ...VALID_FORM, name: '{{message}} $&' })).toContain('{{message}} $&amp;')
  })
})

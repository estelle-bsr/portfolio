import { renderContactEmail } from './_lib/email.js'
import { createPostHandler } from './_lib/http.js'
import { readContactForm } from './_lib/validation.js'

const OWNER_EMAIL = 'estelleboisserie@orange.fr'
const CAPTCHA_VERIFICATION_URL = 'https://api.hcaptcha.com/siteverify'
const EMAIL_SENDING_URL = 'https://api.brevo.com/v3/smtp/email'
const SERVICE_TIMEOUT_MS = 8000
const CONTACT_LIMITS = { maxRequests: 5, windowMs: 10 * 60 * 1000 }

/**
 * Asks hCaptcha whether the visitor solved the challenge.
 * @param {string} captchaToken Token produced by the widget.
 * @returns {Promise<boolean>} True when the token is valid.
 */
async function isCaptchaValid(captchaToken) {
  const verification = await fetch(CAPTCHA_VERIFICATION_URL, {
    method: 'POST',
    body: new URLSearchParams({ secret: process.env.HCAPTCHA_SECRET_KEY, response: captchaToken }),
    signal: AbortSignal.timeout(SERVICE_TIMEOUT_MS),
  })
  const { success, 'error-codes': errorCodes } = await verification.json()
  if (success !== true) console.warn('hCaptcha refused the token:', errorCodes)
  return success === true
}

/**
 * Sends the message to the site owner through Brevo.
 * @param {{ name: string, email: string, message: string }} fields Validated form fields.
 * @returns {Promise<boolean>} True when Brevo accepted the email.
 */
async function sendContactEmail(fields) {
  const response = await fetch(EMAIL_SENDING_URL, {
    method: 'POST',
    headers: { 'api-key': process.env.BREVO_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({
      sender: { name: fields.name, email: OWNER_EMAIL },
      to: [{ email: OWNER_EMAIL }],
      replyTo: { name: fields.name, email: fields.email },
      subject: `Nouveau message de ${fields.name} depuis le portfolio`,
      htmlContent: renderContactEmail(fields),
    }),
    signal: AbortSignal.timeout(SERVICE_TIMEOUT_MS),
  })
  if (!response.ok) console.error(`Brevo refused the email (${response.status}):`, await response.text())
  return response.ok
}

/**
 * Handles a contact form submission.
 * @param {object} request Incoming request.
 * @param {object} response Outgoing response.
 * @returns {Promise<void>} JSON response: { success: true } or { error }.
 */
async function handleContact(request, response) {
  // Only robots fill this hidden field: pretend it worked so that they do not adapt.
  if (request.body?.website) return response.status(200).json({ success: true })

  const fields = readContactForm(request.body)
  if (!fields) {
    console.warn('Invalid contact form.')
    return response.status(400).json({ error: 'invalid_form' })
  }

  if (!process.env.HCAPTCHA_SECRET_KEY || !process.env.BREVO_API_KEY) {
    console.error('Missing HCAPTCHA_SECRET_KEY or BREVO_API_KEY.')
    return response.status(500).json({ error: 'server_error' })
  }
  if (!(await isCaptchaValid(fields.captchaToken))) return response.status(400).json({ error: 'invalid_captcha' })
  if (!(await sendContactEmail(fields))) return response.status(502).json({ error: 'email_not_sent' })
  return response.status(200).json({ success: true })
}

export default createPostHandler(CONTACT_LIMITS, handleContact)

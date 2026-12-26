export const MAX_CHAT_MESSAGE_LENGTH = 1000
const MAX_REPLY_LENGTH = 5000
const MAX_HISTORY_ITEMS = 10
const MAX_NAME_LENGTH = 100
const MAX_EMAIL_LENGTH = 254
const MAX_CONTACT_MESSAGE_LENGTH = 5000

const EMAIL_PATTERN = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/
const CONTROL_CHARACTERS = /\p{Cc}+/gu

/**
 * Cleans a text field and checks its length.
 * @param {unknown} value Raw value received from the browser.
 * @param {number} maxLength Longest accepted text.
 * @returns {string|null} Trimmed text, or null when it is missing, empty or too long.
 */
export function readText(value, maxLength) {
  if (typeof value !== 'string') return null
  const text = value.trim()
  return text && text.length <= maxLength ? text : null
}

/**
 * Validates the contact form.
 * @param {object} body Request body.
 * @returns {{ name: string, email: string, message: string, captchaToken: string }|null} Clean fields, or null.
 */
export function readContactForm(body) {
  const name = readText(body?.name, MAX_NAME_LENGTH)?.replace(CONTROL_CHARACTERS, ' ')
  const email = readText(body?.email, MAX_EMAIL_LENGTH)
  const message = readText(body?.message, MAX_CONTACT_MESSAGE_LENGTH)
  const captchaToken = readText(body?.captchaToken, Infinity)
  if (!name || !email || !message || !captchaToken || !EMAIL_PATTERN.test(email)) return null
  return { name, email, message, captchaToken }
}

/**
 * Keeps the valid part of the conversation sent by the browser, in the format expected by Gemini.
 * @param {unknown} history Raw list of { role, text } messages.
 * @returns {{ role: string, parts: { text: string }[] }[]} Latest messages, starting with a user message.
 */
export function readChatHistory(history) {
  if (!Array.isArray(history)) return []
  const messages = history
    .slice(-MAX_HISTORY_ITEMS)
    .filter((item) => ['user', 'model'].includes(item?.role) && readText(item.text, MAX_REPLY_LENGTH))
    .map(({ role, text }) => ({ role, parts: [{ text }] }))
  const firstUserIndex = messages.findIndex(({ role }) => role === 'user')
  return firstUserIndex === -1 ? [] : messages.slice(firstUserIndex)
}

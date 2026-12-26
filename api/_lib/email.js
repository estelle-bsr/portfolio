import { readFileSync } from 'node:fs'

const EMAIL_TEMPLATE = readFileSync(new URL('./email-template.html', import.meta.url), 'utf8')
const HTML_ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

/**
 * Neutralises HTML so that visitor text cannot inject markup in the email.
 * @param {string} text Visitor text.
 * @returns {string} Text safe to insert in HTML content and quoted attributes.
 */
function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (character) => HTML_ENTITIES[character])
}

/**
 * Fills the notification email with the contact form.
 * @param {{ name: string, email: string, message: string }} fields Validated form fields.
 * @returns {string} HTML body of the email.
 */
export function renderContactEmail(fields) {
  return EMAIL_TEMPLATE.replace(/\{\{(name|email|message)\}\}/g, (_placeholder, field) => escapeHtml(fields[field]))
}

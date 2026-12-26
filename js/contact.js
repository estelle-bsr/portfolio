import { postJson } from './api-client.js'
import { getCaptchaToken, loadCaptcha, resetCaptcha } from './captcha.js'
import { launchConfetti } from './confetti.js'
import { openDialog } from './dialogs.js'
import { translate } from './i18n.js'

/**
 * Sends the contact form and shows the result.
 * @param {HTMLFormElement} form Contact form.
 * @returns {Promise<void>} Resolves once the result is displayed.
 */
async function sendForm(form) {
  const status = document.getElementById('form-status')
  const submitButton = form.querySelector('[type="submit"]')
  const captchaToken = getCaptchaToken()
  if (!captchaToken) {
    loadCaptcha(document.getElementById('captcha'))
    status.textContent = translate('contact.captchaRequired')
    return
  }

  status.textContent = translate('contact.sending')
  submitButton.disabled = true
  try {
    await postJson('/api/contact', { ...Object.fromEntries(new FormData(form)), captchaToken })
    form.reset()
    openDialog('popup-success')
    launchConfetti()
  } catch {
    openDialog('popup-error')
  } finally {
    status.textContent = ''
    submitButton.disabled = false
    resetCaptcha()
  }
}

/**
 * Connects the contact form.
 * @returns {void}
 */
export function initContactForm() {
  const form = document.getElementById('contact-form')
  if (!form) return
  form.addEventListener('focusin', () => loadCaptcha(document.getElementById('captcha')), { once: true })
  form.addEventListener('submit', (event) => {
    event.preventDefault()
    sendForm(form)
  })
}

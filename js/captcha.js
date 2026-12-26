import { getLanguage } from './i18n.js'

const CAPTCHA_SCRIPT_URL = 'https://js.hcaptcha.com/1/api.js?render=explicit&onload=onCaptchaLoaded'

let widgetId = null
let isRequested = false

/**
 * Loads hCaptcha and shows its widget. Called on first use of the form, so that
 * visitors who only read the page never contact hCaptcha.
 * @param {HTMLElement} container Element holding the site key.
 * @returns {void}
 */
export function loadCaptcha(container) {
  if (isRequested) return
  isRequested = true
  window.onCaptchaLoaded = () => {
    widgetId = window.hcaptcha.render(container, { sitekey: container.dataset.sitekey })
  }
  const script = document.createElement('script')
  script.src = `${CAPTCHA_SCRIPT_URL}&hl=${getLanguage()}`
  script.addEventListener('error', () => {
    script.remove()
    isRequested = false
  })
  document.head.append(script)
}

/**
 * Reads the proof that the visitor solved the captcha.
 * @returns {string} Token, or an empty string when the captcha is not solved.
 */
export function getCaptchaToken() {
  return widgetId === null ? '' : window.hcaptcha.getResponse(widgetId)
}

/**
 * Resets the widget: a token can be verified only once.
 * @returns {void}
 */
export function resetCaptcha() {
  if (widgetId !== null) window.hcaptcha.reset(widgetId)
}

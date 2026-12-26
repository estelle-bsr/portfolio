import { renderRichText } from './rich-text.js'
import { en } from './translations/en.js'
import { fr } from './translations/fr.js'

const DEFAULT_LANGUAGE = 'fr'
const TRANSLATIONS = { fr, en }
const TRANSLATED_ATTRIBUTES = { i18nAlt: 'alt', i18nPlaceholder: 'placeholder', i18nAriaLabel: 'aria-label' }
const TRANSLATED_SELECTOR =
  '[data-i18n], [data-i18n-rich], [data-i18n-alt], [data-i18n-placeholder], [data-i18n-aria-label]'

/**
 * Reads the language of the page.
 * @returns {string} "fr" or "en".
 */
export function getLanguage() {
  const { lang } = document.documentElement
  return lang in TRANSLATIONS ? lang : DEFAULT_LANGUAGE
}

/**
 * Finds a text in the current language.
 * @param {string} key Dot-separated path, such as "hero.title".
 * @returns {string|string[]} Translation, or the key itself when it does not exist.
 */
export function translate(key) {
  const translation = key.split('.').reduce((node, part) => node?.[part], TRANSLATIONS[getLanguage()])
  return translation ?? key
}

/**
 * Translates one element according to its data-i18n attributes.
 * @param {HTMLElement} element Element to translate.
 * @returns {void}
 */
export function translateElement(element) {
  const { i18n, i18nRich } = element.dataset
  if (i18n) element.textContent = translate(i18n)
  if (i18nRich) renderRichText(element, translate(i18nRich))
  Object.entries(TRANSLATED_ATTRIBUTES).forEach(([dataName, attribute]) => {
    if (element.dataset[dataName]) element.setAttribute(attribute, translate(element.dataset[dataName]))
  })
}

/**
 * Translates the whole page and announces the change with a "languagechanged" event.
 * @param {string} language "fr" or "en".
 * @returns {void}
 */
function setLanguage(language) {
  if (!(language in TRANSLATIONS)) return
  document.documentElement.lang = language
  document.querySelectorAll(TRANSLATED_SELECTOR).forEach(translateElement)
  document.querySelectorAll('[data-language-content]').forEach((content) => {
    content.hidden = content.dataset.languageContent !== language
  })
  document.querySelectorAll('.lang-option').forEach((button) => {
    const isActive = button.dataset.lang === language
    button.classList.toggle('is-active', isActive)
    button.setAttribute('aria-pressed', String(isActive))
  })
  document.dispatchEvent(new CustomEvent('languagechanged'))
}

/**
 * Connects the FR and EN buttons.
 * @returns {void}
 */
export function initLanguageSwitcher() {
  document.querySelectorAll('.lang-option').forEach((button) => {
    button.addEventListener('click', () => setLanguage(button.dataset.lang))
  })
}

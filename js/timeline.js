import { translateElement } from './i18n.js'

/**
 * Shows only the timeline items of one category.
 * @param {string} category "pro", "edu", "vol" or "all".
 * @returns {void}
 */
function showCategory(category) {
  document.querySelectorAll('.filter-btn').forEach((button) => {
    const isActive = button.dataset.filter === category
    button.classList.toggle('is-active', isActive)
    button.setAttribute('aria-pressed', String(isActive))
  })
  document.querySelectorAll('.timeline-item').forEach((item) => {
    item.hidden = category !== 'all' && item.dataset.category !== category
  })
  document.dispatchEvent(new CustomEvent('layoutchanged'))
}

/**
 * Connects the timeline filter buttons.
 * @returns {void}
 */
export function initTimelineFilter() {
  document.querySelectorAll('.filter-btn').forEach((button) => {
    button.addEventListener('click', () => showCategory(button.dataset.filter))
  })
}

/**
 * Connects the "read more" buttons of the long descriptions.
 * @returns {void}
 */
export function initReadMore() {
  document.querySelectorAll('.btn-read-more').forEach((button) => {
    button.addEventListener('click', () => {
      const isExpanded = button.previousElementSibling.classList.toggle('is-expanded')
      button.dataset.i18n = isExpanded ? 'experience.readLess' : 'experience.readMore'
      button.setAttribute('aria-expanded', String(isExpanded))
      translateElement(button)
      document.dispatchEvent(new CustomEvent('layoutchanged'))
    })
  })
}

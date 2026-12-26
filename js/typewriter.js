import { translate } from './i18n.js'

const TYPING_DELAY_MS = 55
const DELETING_DELAY_MS = 30
const PAUSE_MS = 1800

/**
 * Types and deletes the hero phrases in a loop, and restarts when the language changes.
 * @returns {void}
 */
export function initTypewriter() {
  const output = document.getElementById('typewriter')
  if (!output) return
  let timer
  let phraseIndex
  let visibleLength
  let isDeleting

  /**
   * Shows one more (or one less) character, then schedules the next step.
   * @returns {void}
   */
  function showNextStep() {
    const phrases = translate('hero.typewriter')
    const phrase = phrases[phraseIndex]
    visibleLength += isDeleting ? -1 : 1
    output.textContent = phrase.slice(0, visibleLength)

    let delay = isDeleting ? DELETING_DELAY_MS : TYPING_DELAY_MS
    if (!isDeleting && visibleLength === phrase.length) {
      isDeleting = true
      delay = PAUSE_MS
    } else if (isDeleting && visibleLength === 0) {
      isDeleting = false
      phraseIndex = (phraseIndex + 1) % phrases.length
    }
    timer = setTimeout(showNextStep, delay)
  }

  /**
   * Starts again from the first phrase.
   * @returns {void}
   */
  function restart() {
    clearTimeout(timer)
    phraseIndex = 0
    visibleLength = 0
    isDeleting = false
    showNextStep()
  }

  document.addEventListener('languagechanged', restart)
  restart()
}

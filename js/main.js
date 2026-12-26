/** Entry point shared by every page: each feature starts only when its elements are present. */
import { initAnimations } from './animations.js'
import { initChatbot } from './chatbot.js'
import { initContactForm } from './contact.js'
import { initDialogs } from './dialogs.js'
import { initHeroScene } from './hero-scene.js'
import { initLanguageSwitcher } from './i18n.js'
import { initFooterYear, initMobileMenu, initNavbarScroll, initThemeToggle } from './navigation.js'
import { initProjects } from './projects.js'
import { initReadMore, initTimelineFilter } from './timeline.js'
import { initTypewriter } from './typewriter.js'

const FEATURES = [
  initLanguageSwitcher,
  initNavbarScroll,
  initThemeToggle,
  initMobileMenu,
  initFooterYear,
  initProjects,
  initTimelineFilter,
  initReadMore,
  initDialogs,
  initChatbot,
  initContactForm,
  initTypewriter,
  initAnimations,
  initHeroScene,
]

/**
 * Starts a feature without letting its failure affect the others.
 * @param {() => void|Promise<void>} startFeature Initialisation function.
 * @returns {Promise<void>} Resolves once the feature has started or failed.
 */
async function startSafely(startFeature) {
  try {
    await startFeature()
  } catch (error) {
    console.warn(`${startFeature.name} is unavailable:`, error)
  }
}

FEATURES.forEach(startSafely)

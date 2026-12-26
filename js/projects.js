import { translateElement } from './i18n.js'

const INITIALLY_VISIBLE_PROJECTS = 6

/**
 * Shows the first projects only, with a button that reveals or hides the others.
 * @returns {void}
 */
export function initProjects() {
  const button = document.getElementById('projects-toggle')
  if (!button) return
  const otherProjects = [...document.querySelectorAll('.project-card')].slice(INITIALLY_VISIBLE_PROJECTS)

  /**
   * Shows or hides the other projects and updates the button.
   * @param {boolean} isExpanded True to show every project.
   * @returns {void}
   */
  function setExpanded(isExpanded) {
    otherProjects.forEach((project) => {
      project.hidden = !isExpanded
    })
    button.dataset.i18n = isExpanded ? 'projects.showLess' : 'projects.showAll'
    button.setAttribute('aria-expanded', String(isExpanded))
    translateElement(button)
    document.dispatchEvent(new CustomEvent('layoutchanged'))
  }

  button.addEventListener('click', () => {
    const isExpanded = button.getAttribute('aria-expanded') === 'true'
    setExpanded(!isExpanded)
    if (isExpanded) button.scrollIntoView({ block: 'center' })
  })
  button.hidden = false
  setExpanded(false)
}

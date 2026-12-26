const SCROLL_THRESHOLD_PX = 40

/**
 * Gives the navigation bar a solid background once the page is scrolled.
 * @returns {void}
 */
export function initNavbarScroll() {
  const navbar = document.getElementById('navbar')
  if (!navbar) return
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > SCROLL_THRESHOLD_PX)
  })
}

/**
 * Connects the light and dark theme button.
 * @returns {void}
 */
export function initThemeToggle() {
  const { dataset } = document.documentElement
  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    dataset.theme = dataset.theme === 'light' ? 'dark' : 'light'
  })
}

/**
 * Opens and closes the mobile menu.
 * @returns {void}
 */
export function initMobileMenu() {
  const toggleButton = document.getElementById('nav-toggle')
  const links = document.getElementById('nav-links')
  if (!toggleButton || !links) return

  toggleButton.addEventListener('click', () => {
    const isOpen = links.classList.toggle('is-open')
    toggleButton.setAttribute('aria-expanded', String(isOpen))
  })
  links.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      links.classList.remove('is-open')
      toggleButton.setAttribute('aria-expanded', 'false')
    })
  })
}

/**
 * Writes the current year in the footer.
 * @returns {void}
 */
export function initFooterYear() {
  const year = document.getElementById('year')
  if (year) year.textContent = String(new Date().getFullYear())
}

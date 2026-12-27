import { gsap, ScrollTrigger } from '../assets/vendor/gsap.js'
import { prefersReducedMotion } from './motion.js'

const REVEAL_DURATION = 0.8
const REVEAL_EASE = 'power3.out'
const COUNTER_DURATION = 1.6
const COUNTER_DELAY = 1
const TITLE_WORD_STAGGER = 0.03
const TIMELINE_OFFSET_PX = 40
const POINTER_FOLLOW = { duration: 0.5, ease: 'power2.out' }
const POINTER_RELEASE = { duration: 0.6, ease: REVEAL_EASE }
const CARD_TILT_DEGREES = 8
const TILT_PERSPECTIVE_PX = 800
const MAGNET_STRENGTH = { x: 0.3, y: 0.4 }
const CORNER_POSITIONS = ['tl', 'tr', 'bl', 'br']
const ANIMATED_TITLES = '.hero-title, .section-title'
const CARDS = '.project-card, .skill-card, .info-card, .timeline-card, .skills-row'
const TILTED_CARDS = '.skill-card, .info-card, .timeline-card'
const HERO_ENTRANCE = [
  ['.hero-name, .hero .eyebrow', { y: 14 }, 0.1],
  ['.hero-title .reveal-word-inner', { yPercent: 110, stagger: 0.025 }, 0.25],
  ['.hero-desc', { y: 20 }, 0.4],
  ['.hero-sub', { y: 20 }, 0.5],
  ['.hero-actions', { y: 20 }, 0.65],
  ['.hero-stats', { y: 20 }, 0.8],
  ['.character-stage', { scale: 0.85, y: 40, duration: 1.1 }, 0.3],
  ['.float-badge', { y: 20, scale: 0.9, stagger: 0.12 }, 0.9],
]
const SCROLL_REVEALS = [
  ['.section-head', { y: 30 }],
  ['.about-photo', { y: 24 }],
  ['.about-text', { y: 24 }],
  ['.info-card', { y: 30, stagger: 0.15 }],
  ['.extra-block', { y: 24, stagger: 0.15 }],
  ['.skill-card', { y: 30, stagger: 0.08 }],
  ['.skills-row', { y: 24, stagger: 0.12 }],
  ['.project-card', { y: 50, scale: 0.92, stagger: 0.12 }],
  ['.contact-form', { y: 30 }],
]

/**
 * Wraps each word of a title in two spans, so that words can slide in from behind a mask.
 * @param {HTMLElement} title Title to split.
 * @returns {void}
 */
function splitIntoWords(title) {
  const pieces = title.textContent.trim().split(/(\s+)/)
  title.replaceChildren(
    ...pieces.map((piece) => {
      if (!piece.trim()) return piece
      const mask = document.createElement('span')
      const word = document.createElement('span')
      mask.className = 'reveal-word'
      word.className = 'reveal-word-inner'
      word.textContent = piece
      mask.append(word)
      return mask
    }),
  )
}

/**
 * Splits every animated title of the page.
 * @returns {void}
 */
function splitTitles() {
  document.querySelectorAll(ANIMATED_TITLES).forEach(splitIntoWords)
}

/**
 * Plays the entrance of the hero and counts its figures up.
 * @returns {void}
 */
function animateHero() {
  const timeline = gsap.timeline({ defaults: { opacity: 0, ease: REVEAL_EASE, duration: REVEAL_DURATION } })
  HERO_ENTRANCE.forEach(([selector, from, startTime]) => timeline.from(selector, from, startTime))
  document.querySelectorAll('.stat-num').forEach((counter) => {
    gsap.from(counter, { textContent: 0, snap: { textContent: 1 }, duration: COUNTER_DURATION, delay: COUNTER_DELAY })
  })
}

/**
 * Reveals the sections, titles and timeline items as they enter the screen.
 * @returns {void}
 */
function animateOnScroll() {
  const defaults = { opacity: 0, duration: REVEAL_DURATION, ease: REVEAL_EASE }
  document.querySelectorAll('main > .section').forEach((section) => {
    SCROLL_REVEALS.forEach(([selector, from]) => {
      const elements = section.querySelectorAll(selector)
      if (elements.length === 0) return
      gsap.from(elements, { ...defaults, ...from, scrollTrigger: { trigger: section, start: 'top 82%' } })
    })
  })
  document.querySelectorAll('.section-title').forEach((title) => {
    const words = title.querySelectorAll('.reveal-word-inner')
    gsap.from(words, {
      ...defaults,
      yPercent: 110,
      stagger: TITLE_WORD_STAGGER,
      scrollTrigger: { trigger: title, start: 'top 85%' },
    })
  })
  document.querySelectorAll('.timeline-item').forEach((item, index) => {
    const offset = index % 2 === 0 ? -TIMELINE_OFFSET_PX : TIMELINE_OFFSET_PX
    gsap.from(item, { ...defaults, x: offset, scrollTrigger: { trigger: item, start: 'top 85%' } })
  })
}

/**
 * Adds the dashed corners that appear when a card is hovered.
 * @returns {void}
 */
function addCardCorners() {
  document.querySelectorAll(CARDS).forEach((card) => {
    card.classList.add('has-corners')
    CORNER_POSITIONS.forEach((position) => {
      const corner = document.createElement('span')
      corner.className = `corner corner-${position}`
      card.append(corner)
    })
  })
}

/**
 * Moves an element with the pointer and puts it back when the pointer leaves.
 * @param {string} selector Elements to connect.
 * @param {(offset: { x: number, y: number }, bounds: DOMRect) => object} getMovement Turns the pointer offset from the
 *   centre, in pixels, into GSAP properties.
 * @param {object} rest GSAP properties of the resting position.
 * @returns {void}
 */
function followPointer(selector, getMovement, rest) {
  document.querySelectorAll(selector).forEach((element) => {
    element.addEventListener('mousemove', ({ clientX, clientY }) => {
      const bounds = element.getBoundingClientRect()
      const offset = { x: clientX - bounds.left - bounds.width / 2, y: clientY - bounds.top - bounds.height / 2 }
      gsap.to(element, { ...getMovement(offset, bounds), ...POINTER_FOLLOW })
    })
    element.addEventListener('mouseleave', () => gsap.to(element, { ...rest, ...POINTER_RELEASE }))
  })
}

/**
 * Tilts the cards and attracts the buttons towards the pointer.
 * @returns {void}
 */
function initPointerEffects() {
  followPointer(
    TILTED_CARDS,
    (offset, bounds) => ({
      rotateY: (offset.x / bounds.width) * CARD_TILT_DEGREES,
      rotateX: (-offset.y / bounds.height) * CARD_TILT_DEGREES,
      transformPerspective: TILT_PERSPECTIVE_PX,
    }),
    { rotateX: 0, rotateY: 0 },
  )
  followPointer('.btn', (offset) => ({ x: offset.x * MAGNET_STRENGTH.x, y: offset.y * MAGNET_STRENGTH.y }), {
    x: 0,
    y: 0,
  })
}

/**
 * Starts every decorative animation, unless the visitor asked for less motion.
 * @returns {void}
 */
export function initAnimations() {
  addCardCorners()
  if (prefersReducedMotion()) return

  splitTitles()
  document.addEventListener('languagechanged', splitTitles)
  if (document.getElementById('hero')) {
    gsap.registerPlugin(ScrollTrigger)
    animateHero()
    animateOnScroll()
    document.addEventListener('layoutchanged', () => ScrollTrigger.refresh())
  }
  if (window.matchMedia('(hover: hover)').matches) initPointerEffects()
}

/**
 * Tells whether the visitor asked their system to limit animations.
 * @returns {boolean} True when animations must be avoided.
 */
export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

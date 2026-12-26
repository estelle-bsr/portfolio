import { prefersReducedMotion } from './motion.js'

const DURATION_MS = 3000
const PARTICLES_PER_FRAME = 5
const SPREAD_DEGREES = 55
const COLORS = ['#d1345b', '#ffffff']
const CANNONS = [
  { angle: 60, origin: { x: 0 } },
  { angle: 120, origin: { x: 1 } },
]

/**
 * Launches confetti from both sides of the screen. The library is only downloaded at that moment.
 * @returns {Promise<void>} Resolves once the animation has started.
 */
export async function launchConfetti() {
  if (prefersReducedMotion()) return
  const { default: confetti } = await import('../assets/vendor/confetti.js')
  // The content security policy forbids workers created on the fly.
  const fire = confetti.create(undefined, { resize: true, useWorker: false })
  const endTime = Date.now() + DURATION_MS

  /**
   * Fires both cannons, then schedules the next frame.
   * @returns {void}
   */
  function fireFrame() {
    CANNONS.forEach((cannon) =>
      fire({ ...cannon, particleCount: PARTICLES_PER_FRAME, spread: SPREAD_DEGREES, colors: COLORS }),
    )
    if (Date.now() < endTime) requestAnimationFrame(fireFrame)
  }
  fireFrame()
}

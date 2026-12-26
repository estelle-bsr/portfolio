const MAX_TRACKED_VISITORS = 1000

/**
 * Creates an in-memory sliding-window limiter.
 * Each Vercel instance has its own memory, so this slows abuse down but does not replace a firewall rule.
 * @param {{ maxRequests: number, windowMs: number }} limits Requests allowed per visitor during the window.
 * @param {() => number} now Clock, replaceable in tests.
 * @returns {(visitor: string) => boolean} Function that records a request and tells whether it is allowed.
 */
export function createRateLimiter({ maxRequests, windowMs }, now = Date.now) {
  const requestTimes = new Map()

  return (visitor) => {
    const currentTime = now()
    const recentTimes = (requestTimes.get(visitor) ?? []).filter((time) => currentTime - time < windowMs)
    if (recentTimes.length >= maxRequests) return false

    requestTimes.delete(visitor)
    requestTimes.set(visitor, [...recentTimes, currentTime])
    if (requestTimes.size > MAX_TRACKED_VISITORS) requestTimes.delete(requestTimes.keys().next().value)
    return true
  }
}

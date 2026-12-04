import { NARROW_QUERY, TOUCH_QUERY } from '../src/lib/media'

/**
 * Pretend to be a particular screen. jsdom has no real media queries, so this stands in for
 * window.matchMedia: `narrow` = an iPad in portrait, `touch` = a finger rather than a mouse.
 * Calling it again (e.g. to "rotate" the iPad) notifies the app, as a real browser would.
 */
const listeners = new Set<() => void>()
let current = { narrow: false, touch: false }

export function setScreen(screen: { narrow?: boolean; touch?: boolean }) {
  current = { narrow: !!screen.narrow, touch: !!screen.touch }
  window.matchMedia = ((query: string) => ({
    matches: query === NARROW_QUERY ? current.narrow : query === TOUCH_QUERY ? current.touch : false,
    media: query,
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  })) as unknown as typeof window.matchMedia
  for (const fn of [...listeners]) fn()
}

/** Back to the default (no media queries, i.e. a desktop with a mouse). */
export function resetScreen() {
  listeners.clear()
  current = { narrow: false, touch: false }
  if (typeof window !== 'undefined') delete (window as { matchMedia?: unknown }).matchMedia
}

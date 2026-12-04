import { useSyncExternalStore } from 'react'

/** Below this width (CSS px) the panels become tabs: iPads in portrait, narrow windows. */
export const NARROW_QUERY = '(max-width: 1100px)'
/** A finger rather than a mouse: bigger controls, fewer things side by side. */
export const TOUCH_QUERY = '(pointer: coarse)'

/** Whether a CSS media query matches, kept up to date (e.g. when an iPad is rotated). */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      if (typeof window === 'undefined' || !window.matchMedia) return () => {}
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : false),
  )
}

export const useNarrow = () => useMediaQuery(NARROW_QUERY)
export const useTouch = () => useMediaQuery(TOUCH_QUERY)

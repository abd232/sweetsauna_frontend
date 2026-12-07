/*
 * useMediaQuery.js — true while the screen matches a CSS media query, and updates when it changes
 * (e.g. rotating a tablet or resizing the window).
 *
 *   const isDesktop = useMediaQuery('(min-width: 1024px)')
 */
import { useCallback, useSyncExternalStore } from 'react'

export function useMediaQuery(query) {
  const subscribe = useCallback(
    (onChange) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    [query],
  )
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches)
}

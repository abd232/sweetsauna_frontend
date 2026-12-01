/*
 * useOverlay.js — shared behavior for anything that slides over the page
 * (mobile menu, cart drawer, mobile filters):
 *   - stops the page behind it from scrolling
 *   - closes it when the Escape key is pressed
 */
import { useEffect } from 'react'

export function useOverlay(isOpen, onClose) {
  useEffect(() => {
    if (!isOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, onClose])
}

/*
 * toastAction.js — run a save/delete and show its progress as a toast:
 *   "Deleting…" (spinner) → "Deleted" ✅   or   → the error ❌
 *
 * Returns true if it worked, false if it failed (the error toast was already shown),
 * so callers never get an unhandled error.
 */
import toast from 'react-hot-toast'

export function toastAction(promise, messages) {
  toast.promise(promise, messages)
  return promise.then(
    () => true,
    () => false,
  )
}

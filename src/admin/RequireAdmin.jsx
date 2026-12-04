/*
 * RequireAdmin.jsx — the lock on every admin page.
 * Shows the page only to a signed-in admin who passed two-step sign-in;
 * everyone else is sent to /admin/login (and comes back here after signing in).
 *
 * The backend enforces the same rule on every /api/admin call — this guard is
 * just so the browser shows the login page instead of empty screens.
 */
import { useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import { ME_QUERY_KEY, useMe } from '../api/auth'

export default function RequireAdmin({ children }) {
  const me = useMe()
  const location = useLocation()
  const queryClient = useQueryClient()

  // If any admin API call says "401 not signed in" (e.g. the session expired), check again.
  useEffect(() => {
    const recheck = () => queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY })
    window.addEventListener('admin:unauthorized', recheck)
    return () => window.removeEventListener('admin:unauthorized', recheck)
  }, [queryClient])

  if (me.isLoading) {
    return (
      <div className="admin admin-login" dir="ltr">
        <Loader2 size={30} className="admin-spin" />
      </div>
    )
  }

  if (!me.data?.isAdmin) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  }

  return children
}

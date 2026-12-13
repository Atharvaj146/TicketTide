import { useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-semibold transition ${isActive ? 'bg-white/15 text-white' : 'text-indigo-100 hover:bg-white/10 hover:text-white'}`

export function Layout() {
  const { user, signOut } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-20 bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 shadow-md">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-white">
            <span aria-hidden>🎟️</span> TicketTide
          </Link>
          {user && (
            <>
              <button
                type="button"
                className="rounded-lg p-2 text-white sm:hidden"
                aria-label="Toggle menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((open) => !open)}
              >
                ☰
              </button>
              <div className={`${menuOpen ? 'flex' : 'hidden'} w-full flex-col gap-1 sm:flex sm:w-auto sm:flex-row sm:items-center`}>
                <NavLink to="/" end className={linkClass} onClick={() => setMenuOpen(false)}>
                  Events
                </NavLink>
                <NavLink to="/bookings" className={linkClass} onClick={() => setMenuOpen(false)}>
                  My Bookings
                </NavLink>
                {user.role === 'admin' && (
                  <NavLink to="/admin" className={linkClass} onClick={() => setMenuOpen(false)}>
                    Admin
                  </NavLink>
                )}
                <span className="px-3 text-sm text-indigo-100 sm:border-l sm:border-white/20">
                  {user.name}
                  {user.role === 'admin' && <span className="ml-2 rounded bg-amber-300 px-1.5 py-0.5 text-xs font-bold text-amber-900">ADMIN</span>}
                </span>
                <button type="button" onClick={signOut} className="rounded-lg px-3 py-2 text-left text-sm font-semibold text-white ring-1 ring-white/30 hover:bg-white/10">
                  Log out
                </button>
              </div>
            </>
          )}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}

/** Redirects to the login page when nobody is signed in (or to home when an admin page is opened by a user). */
export function RequireAuth({ adminOnly = false, children }: { adminOnly?: boolean; children: React.ReactNode }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />
  return <>{children}</>
}

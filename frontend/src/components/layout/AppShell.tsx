import { AnimatePresence } from 'motion/react'
import { Navigate, useLocation, useOutlet } from 'react-router-dom'
import { Toaster } from 'sonner'
import { useAuth } from '../../auth/AuthContext'
import { PageTransition } from '../motion/primitives'
import { Logo, Navbar } from './Navbar'
import { SmoothScroll } from './SmoothScroll'

/** Shared chrome for every page: nav, animated route transitions, footer and toasts. */
export function AppShell() {
  const location = useLocation()
  const outlet = useOutlet()

  return (
    <SmoothScroll>
      <div className="min-h-screen bg-ink text-white">
        <Navbar />
        <AnimatePresence mode="wait">
          <PageTransition key={location.pathname}>{outlet}</PageTransition>
        </AnimatePresence>
        <Footer />
        <Toaster theme="dark" position="bottom-right" toastOptions={{ className: 'font-sans' }} />
      </div>
    </SmoothScroll>
  )
}

function Footer() {
  return (
    <footer className="mt-24 border-t border-white/5">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <Logo />
        <p className="font-mono text-xs tracking-widest text-white/35 uppercase">Live events · Instant tickets · Built test-first</p>
      </div>
    </footer>
  )
}

/** Sends signed-out visitors to log in, and non-admins away from admin pages. */
export function RequireAuth({ adminOnly = false, children }: { adminOnly?: boolean; children: React.ReactNode }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  if (adminOnly && user.role !== 'admin') return <Navigate to="/events" replace />
  return <>{children}</>
}

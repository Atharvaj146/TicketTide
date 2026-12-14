import { motion, useMotionValueEvent, useScroll } from 'motion/react'
import { LogOut, Menu, Ticket } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { cn } from '../../lib/utils'
import { Sheet, SheetContent, SheetTitle } from '../ui/sheet'

export function Logo() {
  return (
    <Link to="/" className="group flex items-center gap-2 font-display text-xl font-semibold tracking-tight text-white">
      <span className="grid size-8 place-items-center rounded-lg bg-lime text-black transition group-hover:rotate-[-8deg]">
        <Ticket className="size-4" strokeWidth={2.5} />
      </span>
      TicketTide
    </Link>
  )
}

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn('relative px-1 py-2 text-sm font-medium transition', isActive ? 'text-white' : 'text-white/55 hover:text-white')

export function Navbar() {
  const { user, signOut } = useAuth()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 24))

  const links = user
    ? [
        { to: '/events', label: 'Discover' },
        { to: '/bookings', label: 'My Tickets' },
        ...(user.role === 'admin'
          ? [
              { to: '/admin', label: 'Admin' },
              { to: '/admin/check-in', label: 'Check-in' },
            ]
          : []),
      ]
    : []

  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={cn('fixed inset-x-0 top-0 z-40 transition-colors duration-500', scrolled ? 'border-b border-white/5 bg-ink/80 backdrop-blur-xl' : 'bg-transparent')}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8" aria-label="Main">
        <Logo />
        <div className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </div>
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="text-sm text-white/60">
                {user.name}
                {user.role === 'admin' && <span className="ml-2 rounded-full bg-lime/15 px-2 py-0.5 font-mono text-[10px] tracking-widest text-lime">ADMIN</span>}
              </span>
              <button type="button" onClick={signOut} className="grid size-9 place-items-center rounded-full border border-white/10 text-white/70 transition hover:border-white/30 hover:text-white" aria-label="Log out">
                <LogOut className="size-4" />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-white/70 hover:text-white">Log in</Link>
              <Link to="/register" className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-black transition hover:bg-lime">Get started</Link>
            </>
          )}
        </div>
        <button type="button" className="grid size-10 place-items-center rounded-full border border-white/10 text-white md:hidden" aria-label="Open menu" onClick={() => setOpen(true)}>
          <Menu className="size-5" />
        </button>
      </nav>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="border-white/10 bg-panel p-6">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <div className="mt-10 flex flex-col gap-2">
            {(user ? links : [{ to: '/login', label: 'Log in' }, { to: '/register', label: 'Create account' }]).map((link) => (
              <NavLink key={link.to} to={link.to} onClick={() => setOpen(false)} className="font-display text-3xl font-medium text-white/80 hover:text-lime">
                {link.label}
              </NavLink>
            ))}
            {user && (
              <button type="button" onClick={() => { setOpen(false); signOut() }} className="mt-6 text-left font-mono text-sm tracking-widest text-white/50 uppercase hover:text-white">
                Log out · {user.name}
              </button>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </motion.header>
  )
}

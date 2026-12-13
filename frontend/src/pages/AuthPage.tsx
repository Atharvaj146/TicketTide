import { motion } from 'motion/react'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { WordReveal } from '../components/motion/primitives'
import { eventImage } from '../lib/eventImages'

const fieldClass = 'w-full rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-white placeholder:text-white/25 transition focus:border-lime focus:bg-white/[0.05] focus:outline-none'

/** Login and registration share one split-screen layout; `mode` picks the form. */
export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { user, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const isRegister = mode === 'register'

  if (user) return <Navigate to="/events" replace />

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const result = isRegister ? await api.register(form) : await api.login({ email: form.email, password: form.password })
      signIn(result.token, result.user)
      navigate((location.state as { from?: string } | null)?.from ?? '/events', { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not reach the server. Is the API running?')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <div className="grain relative hidden overflow-hidden lg:block">
        <motion.img initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }} src={eventImage({ id: isRegister ? 2 : 1, category: isRegister ? 'festival' : 'concert' }, 1400)} alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/10" />
        <div className="absolute inset-x-12 bottom-14">
          <p className="font-mono text-xs tracking-[0.3em] text-lime uppercase">TicketTide</p>
          <p className="mt-4 font-display text-6xl leading-[0.95] font-semibold tracking-tight text-white">
            <WordReveal text={isRegister ? 'Your front row starts here.' : 'Welcome back to the show.'} />
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 pt-28 pb-16 sm:px-10">
        <motion.form initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.15 }} onSubmit={handleSubmit} noValidate className="w-full max-w-md space-y-6">
          <div>
            <h1 className="font-display text-5xl font-semibold tracking-tight text-white">{isRegister ? 'Create account' : 'Log in'}</h1>
            <p className="mt-2 text-white/50">{isRegister ? 'Book tickets to anything in under a minute.' : 'Pick up where you left off.'}</p>
          </div>

          {error && <p role="alert" className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</p>}

          {isRegister && (
            <label className="block space-y-2">
              <span className="font-mono text-[10px] tracking-[0.2em] text-white/50 uppercase">Full name</span>
              <input name="name" autoComplete="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={fieldClass} placeholder="Asha Rao" />
            </label>
          )}
          <label className="block space-y-2">
            <span className="font-mono text-[10px] tracking-[0.2em] text-white/50 uppercase">Email</span>
            <input name="email" type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={fieldClass} placeholder="you@example.com" />
          </label>
          <label className="block space-y-2">
            <span className="font-mono text-[10px] tracking-[0.2em] text-white/50 uppercase">Password</span>
            <span className="relative block">
              <input name="password" type={showPassword ? 'text' : 'password'} autoComplete={isRegister ? 'new-password' : 'current-password'} required minLength={isRegister ? 8 : undefined} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={`${fieldClass} pr-12`} placeholder={isRegister ? 'At least 8 characters' : '••••••••'} />
              <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute top-1/2 right-4 -translate-y-1/2 text-white/40 hover:text-white">
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </span>
          </label>

          <button type="submit" disabled={submitting} className="flex w-full items-center justify-center gap-2 rounded-full bg-lime py-4 font-semibold text-black transition hover:shadow-[0_0_40px_-8px] hover:shadow-lime disabled:opacity-60">
            {submitting && <Loader2 className="size-4 animate-spin" />}
            {isRegister ? 'Create account' : 'Log in'}
          </button>
          <p className="text-center text-sm text-white/50">
            {isRegister ? 'Already have an account? ' : 'New to TicketTide? '}
            <Link to={isRegister ? '/login' : '/register'} className="font-semibold text-white underline-offset-4 hover:text-lime hover:underline">
              {isRegister ? 'Log in' : 'Create an account'}
            </Link>
          </p>
        </motion.form>
      </div>
    </main>
  )
}

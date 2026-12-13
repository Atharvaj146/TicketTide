import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { Field, Notice, PrimaryButton, type NoticeMessage } from '../components/ui'

/** Login and registration share one layout; `mode` picks the form. */
export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { user, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [notice, setNotice] = useState<NoticeMessage | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const isRegister = mode === 'register'

  if (user) return <Navigate to="/" replace />

  const update = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [field]: e.target.value })

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setNotice(null)
    try {
      const result = isRegister ? await api.register(form) : await api.login({ email: form.email, password: form.password })
      signIn(result.token, result.user)
      navigate((location.state as { from?: string } | null)?.from ?? '/', { replace: true })
    } catch (error) {
      setNotice({ tone: 'error', text: error instanceof ApiError ? error.message : 'Could not reach the server. Is the API running?' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto grid max-w-4xl overflow-hidden rounded-3xl bg-white shadow-xl ring-1 ring-slate-200 md:grid-cols-2">
      <div className="hidden flex-col justify-between bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-10 text-white md:flex">
        <div>
          <p className="text-4xl" aria-hidden>
            🎟️
          </p>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight">Concerts, conferences, cricket and curtain calls.</h1>
          <p className="mt-3 text-indigo-100">Find what&apos;s on, grab your seats in seconds, and manage every booking in one place.</p>
        </div>
        <p className="text-sm text-indigo-200">TicketTide · Event Ticket Booking</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 p-8 sm:p-10" noValidate>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">{isRegister ? 'Create your account' : 'Welcome back'}</h2>
          <p className="mt-1 text-sm text-slate-500">{isRegister ? 'It takes less than a minute.' : 'Log in to browse and book events.'}</p>
        </div>
        <Notice notice={notice} onClose={() => setNotice(null)} />
        {isRegister && <Field label="Full name" name="name" autoComplete="name" required value={form.name} onChange={update('name')} />}
        <Field label="Email" name="email" type="email" autoComplete="email" required value={form.email} onChange={update('email')} />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete={isRegister ? 'new-password' : 'current-password'}
          required
          minLength={isRegister ? 8 : undefined}
          placeholder={isRegister ? 'At least 8 characters' : undefined}
          value={form.password}
          onChange={update('password')}
        />
        <PrimaryButton type="submit" disabled={submitting} className="w-full py-2.5">
          {submitting ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}
        </PrimaryButton>
        <p className="text-center text-sm text-slate-500">
          {isRegister ? 'Already have an account? ' : 'New here? '}
          <Link to={isRegister ? '/login' : '/register'} className="font-semibold text-indigo-600 hover:underline">
            {isRegister ? 'Log in' : 'Create an account'}
          </Link>
        </p>
      </form>
    </div>
  )
}

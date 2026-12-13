import { Loader2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import type { EventInput } from '../../api/client'
import { EVENT_CATEGORIES, type EventItem } from '../../api/types'
import { titleCase } from '../../lib/format'

/** `<input type="datetime-local">` works in local time without a zone; convert to and from ISO. */
const toLocalInput = (iso: string) => {
  const date = new Date(iso)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

const field = 'w-full rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3 text-white placeholder:text-white/25 focus:border-lime focus:outline-none [color-scheme:dark]'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="font-mono text-[10px] tracking-[0.2em] text-white/50 uppercase">{label}</span>
      {children}
    </label>
  )
}

interface EventFormProps {
  initial?: EventItem
  submitting: boolean
  onSubmit: (data: EventInput) => void
  onCancel: () => void
}

/** Create/edit form for admins. Validation errors come back from the API. */
export function EventForm({ initial, submitting, onSubmit, onCancel }: EventFormProps) {
  const [form, setForm] = useState({
    code: initial?.code ?? '',
    name: initial?.name ?? '',
    venue: initial?.venue ?? '',
    category: initial?.category ?? 'concert',
    startsAt: initial ? toLocalInput(initial.startsAt) : '',
    price: initial ? String(initial.price) : '',
    seatsAvailable: initial ? String(initial.seatsAvailable) : '',
    description: initial?.description ?? '',
  })
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm({ ...form, [key]: e.target.value })

  function submit(e: FormEvent) {
    e.preventDefault()
    onSubmit({
      ...form,
      category: form.category as EventItem['category'],
      startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : '',
      price: Number(form.price),
      seatsAvailable: Number(form.seatsAvailable),
    })
  }

  return (
    <form onSubmit={submit} className="space-y-5" aria-label={initial ? 'Edit event' : 'Add event'}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Event code"><input required value={form.code} onChange={set('code')} placeholder="ROCK-2026" className={`${field} font-mono uppercase`} /></Field>
        <Field label="Category">
          <select value={form.category} onChange={set('category')} className={field}>
            {EVENT_CATEGORIES.map((c) => <option key={c} value={c}>{titleCase(c)}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Name"><input required value={form.name} onChange={set('name')} className={field} /></Field>
      <Field label="Venue"><input required value={form.venue} onChange={set('venue')} className={field} /></Field>
      <Field label="Date and time"><input type="datetime-local" required value={form.startsAt} onChange={set('startsAt')} className={field} /></Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Ticket price (₹)"><input type="number" min={0} step="0.01" required value={form.price} onChange={set('price')} className={`${field} font-mono`} /></Field>
        <Field label="Seats available"><input type="number" min={0} step={1} required value={form.seatsAvailable} onChange={set('seatsAvailable')} className={`${field} font-mono`} /></Field>
      </div>
      <Field label="Description"><textarea rows={4} value={form.description} onChange={set('description')} className={field} /></Field>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-white/80 hover:text-white">Cancel</button>
        <button type="submit" disabled={submitting} className="flex items-center gap-2 rounded-full bg-lime px-6 py-2.5 text-sm font-semibold text-black disabled:opacity-60">
          {submitting && <Loader2 className="size-4 animate-spin" />}
          {initial ? 'Save changes' : 'Add event'}
        </button>
      </div>
    </form>
  )
}

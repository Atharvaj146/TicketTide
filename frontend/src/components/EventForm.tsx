import { useState, type FormEvent } from 'react'
import type { EventInput } from '../api/client'
import { EVENT_CATEGORIES, type EventItem } from '../api/types'
import { Field, PrimaryButton, SelectField } from './ui'

/** `<input type="datetime-local">` works in local time without a zone; convert to and from ISO. */
const toLocalInput = (iso: string) => {
  const date = new Date(iso)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

interface EventFormProps {
  initial?: EventItem
  submitting: boolean
  onSubmit: (data: EventInput) => void
  onCancel: () => void
}

/** Create/edit form for admins. Validation messages come back from the API. */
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
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [key]: e.target.value })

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
    <form onSubmit={submit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200" aria-label={initial ? 'Edit event' : 'Add event'}>
      <h2 className="text-xl font-bold text-slate-900">{initial ? `Edit “${initial.name}”` : 'Add a new event'}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Event code" required placeholder="e.g. ROCK-2026" value={form.code} onChange={set('code')} />
        <Field label="Name" required value={form.name} onChange={set('name')} />
        <Field label="Venue" required value={form.venue} onChange={set('venue')} />
        <SelectField label="Category" value={form.category} onChange={set('category')}>
          {EVENT_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category[0].toUpperCase() + category.slice(1)}
            </option>
          ))}
        </SelectField>
        <Field label="Date and time" type="datetime-local" required value={form.startsAt} onChange={set('startsAt')} />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Ticket price (₹)" type="number" min={0} step="0.01" required value={form.price} onChange={set('price')} />
          <Field label="Seats available" type="number" min={0} step={1} required value={form.seatsAvailable} onChange={set('seatsAvailable')} />
        </div>
      </div>
      <label className="block space-y-1 text-sm font-medium text-slate-700">
        <span>Description</span>
        <textarea
          rows={3}
          value={form.description}
          onChange={set('description')}
          className="w-full rounded-lg border-0 px-3 py-2 ring-1 ring-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
        />
      </label>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onCancel} className="rounded-lg px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100">
          Cancel
        </button>
        <PrimaryButton type="submit" disabled={submitting}>
          {submitting ? 'Saving…' : initial ? 'Save changes' : 'Add event'}
        </PrimaryButton>
      </div>
    </form>
  )
}

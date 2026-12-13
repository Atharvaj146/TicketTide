import { useCallback, useEffect, useState } from 'react'
import { api, ApiError, type EventInput } from '../api/client'
import type { EventItem } from '../api/types'
import { CategoryBadge } from '../components/CategoryBadge'
import { EventForm } from '../components/admin/EventForm'
import { EmptyState, Notice, PrimaryButton, Spinner, type NoticeMessage } from '../components/ui'
import { formatDateTime, formatPrice } from '../lib/eventRules'

type Editing = { mode: 'create' } | { mode: 'edit'; event: EventItem } | null

const errorText = (error: unknown) => (error instanceof ApiError ? error.message : 'Something went wrong.')

export function AdminPage() {
  const [events, setEvents] = useState<EventItem[] | null>(null)
  const [editing, setEditing] = useState<Editing>(null)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState<NoticeMessage | null>(null)

  const load = useCallback(async () => {
    try {
      setEvents(await api.listEvents())
    } catch (error) {
      setEvents([])
      setNotice({ tone: 'error', text: errorText(error) })
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function save(data: EventInput) {
    setSaving(true)
    try {
      const saved = editing?.mode === 'edit' ? await api.updateEvent(editing.event.id, data) : await api.createEvent(data)
      setNotice({ tone: 'success', text: `“${saved.name}” ${editing?.mode === 'edit' ? 'updated' : 'added'}.` })
      setEditing(null)
      void load()
    } catch (error) {
      setNotice({ tone: 'error', text: errorText(error) })
    } finally {
      setSaving(false)
    }
  }

  async function remove(event: EventItem) {
    if (!window.confirm(`Delete “${event.name}”? Its bookings will be removed too. This cannot be undone.`)) return
    try {
      await api.deleteEvent(event.id)
      setNotice({ tone: 'success', text: `“${event.name}” deleted.` })
      void load()
    } catch (error) {
      setNotice({ tone: 'error', text: errorText(error) })
    }
  }

  async function addSeats(event: EventItem, seats: number) {
    try {
      const updated = await api.addSeats(event.id, seats)
      setNotice({ tone: 'success', text: `Added ${seats} seat(s) to “${event.name}”. Now ${updated.seatsAvailable} available.` })
      void load()
    } catch (error) {
      setNotice({ tone: 'error', text: errorText(error) })
    }
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-6xl font-semibold tracking-tight text-white">Manage events</h1>
          <p className="mt-1 text-white/50">Add, edit and delete events, and release extra seats.</p>
        </div>
        {!editing && <PrimaryButton onClick={() => setEditing({ mode: 'create' })}>+ Add event</PrimaryButton>}
      </section>

      <Notice notice={notice} onClose={() => setNotice(null)} />

      {editing && (
        <EventForm
          key={editing.mode === 'edit' ? editing.event.id : 'new'}
          initial={editing.mode === 'edit' ? editing.event : undefined}
          submitting={saving}
          onSubmit={save}
          onCancel={() => setEditing(null)}
        />
      )}

      {events === null ? (
        <Spinner />
      ) : events.length === 0 ? (
        <EmptyState title="No upcoming events" hint="Add your first event to get started." />
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-panel shadow-sm ring-1 ring-white/10">
          <table className="min-w-full divide-y divide-white/10 text-sm">
            <thead className="bg-panel/[0.03] text-left text-xs font-semibold tracking-wide text-white/50 uppercase">
              <tr>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">When</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Seats</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {events.map((event) => (
                <tr key={event.id} className="align-top">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-white">{event.name}</p>
                    <p className="text-xs text-white/50">
                      <span className="font-mono">{event.code}</span> · {event.venue}
                    </p>
                    <div className="mt-1">
                      <CategoryBadge category={event.category} />
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-white/60">{formatDateTime(event.startsAt)}</td>
                  <td className="px-4 py-3 text-white">{formatPrice(event.price)}</td>
                  <td className="px-4 py-3">
                    <span className={event.seatsAvailable === 0 ? 'font-semibold text-red-400' : 'text-white'}>{event.seatsAvailable}</span>
                    <AddSeats onAdd={(seats) => addSeats(event, seats)} />
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button onClick={() => setEditing({ mode: 'edit', event })} className="rounded-lg px-3 py-1.5 font-semibold text-lime hover:bg-panel/5">
                      Edit
                    </button>
                    <button onClick={() => remove(event)} className="rounded-lg px-3 py-1.5 font-semibold text-red-300 hover:bg-red-500/10">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function AddSeats({ onAdd }: { onAdd: (seats: number) => void }) {
  const [seats, setSeats] = useState('')
  return (
    <form
      className="mt-2 flex gap-1"
      onSubmit={(e) => {
        e.preventDefault()
        onAdd(Number(seats))
        setSeats('')
      }}
    >
      <input
        type="number"
        min={1}
        step={1}
        aria-label="Seats to add"
        placeholder="+ seats"
        value={seats}
        onChange={(e) => setSeats(e.target.value)}
        className="w-20 rounded-md px-2 py-1 ring-1 ring-white/15 focus:ring-2 focus:ring-lime focus:outline-none"
      />
      <button type="submit" disabled={!seats} className="rounded-md bg-lime text-black px-2 py-1 text-xs font-semibold text-white disabled:opacity-40">
        Add
      </button>
    </form>
  )
}

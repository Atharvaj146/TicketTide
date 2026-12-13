import { useCallback, useEffect, useState } from 'react'
import { api, ApiError, type SearchFilters } from '../api/client'
import type { EventItem } from '../api/types'

const hasFilters = (filters: SearchFilters) => Object.values(filters).some((v) => v && v.trim() !== '')

/** Loads upcoming events (or a filtered search) and exposes a reload function. */
export function useEvents(filters: SearchFilters = {}, enabled = true) {
  const [events, setEvents] = useState<EventItem[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const key = JSON.stringify(filters)

  const load = useCallback(async () => {
    const active = JSON.parse(key) as SearchFilters
    try {
      setError(null)
      setEvents(hasFilters(active) ? await api.searchEvents(active) : await api.listEvents())
    } catch (err) {
      setEvents([])
      setError(err instanceof ApiError ? err.message : 'Could not reach the server.')
    }
  }, [key])

  useEffect(() => {
    if (enabled) void load()
  }, [enabled, load])

  return { events, error, reload: load }
}

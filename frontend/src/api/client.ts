import type { Booking, EventItem, Hold, User, WaitlistEntry } from './types'

const API_BASE = import.meta.env.VITE_API_URL ?? ''
const TOKEN_KEY = 'eventBooking.token'

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

/** An error returned by the API, carrying its machine-readable code and any details. */
export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details: unknown

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message)
    this.status = status
    this.code = code
    this.details = details
  }
}

/** Fires on any 401 so the app can log the user out when a token expires. */
export const UNAUTHORIZED_EVENT = 'eventBooking:unauthorized'

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = tokenStore.get()
  const response = await fetch(`${API_BASE}/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })
  if (response.status === 204) return undefined as T

  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    if (response.status === 401 && token) window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
    throw new ApiError(response.status, body?.error?.code ?? 'UNKNOWN', body?.error?.message ?? 'Request failed.', body?.error?.details)
  }
  return body as T
}

const post = <T>(path: string, data?: unknown) => request<T>(path, { method: 'POST', body: JSON.stringify(data ?? {}) })

export type EventInput = Omit<EventItem, 'id'>
export type SearchFilters = Partial<Record<'name' | 'venue' | 'category' | 'from' | 'to' | 'minPrice' | 'maxPrice', string>>

export interface AiSearchResult {
  query: string
  /** `ai` when the AI's filters were used; `keyword` when it fell back to matching event names. */
  source: 'ai' | 'keyword'
  filters: SearchFilters
  events: EventItem[]
  notice?: string
}

export const api = {
  register: (data: { name: string; email: string; password: string }) => post<{ token: string; user: User }>('/auth/register', data),
  login: (data: { email: string; password: string }) => post<{ token: string; user: User }>('/auth/login', data),

  listEvents: () => request<EventItem[]>('/events'),
  getEvent: (id: number) => request<EventItem>(`/events/${id}`),
  searchEvents: (filters: SearchFilters) => {
    const params = new URLSearchParams(Object.entries(filters).filter(([, v]) => v && v.trim() !== '') as [string, string][])
    return request<EventItem[]>(`/events/search?${params}`)
  },
  /** Plain-language search: returns the filters it was understood as, and the matching events. */
  aiSearch: (q: string) => request<AiSearchResult>(`/events/ai-search?${new URLSearchParams({ q })}`),
  createEvent: (data: EventInput) => post<EventItem>('/events', data),
  updateEvent: (id: number, data: Partial<EventInput>) => request<EventItem>(`/events/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteEvent: (id: number) => request<void>(`/events/${id}`, { method: 'DELETE' }),
  addSeats: (id: number, seats: number) => post<EventItem>(`/events/${id}/add-seats`, { seats }),

  bookTickets: (eventId: number, tickets: number) => post<Booking>(`/events/${eventId}/book`, { tickets }),
  holdSeats: (eventId: number, tickets: number) => post<Hold>(`/events/${eventId}/holds`, { tickets }),
  getHold: (holdId: number) => request<Hold>(`/holds/${holdId}`),
  confirmHold: (holdId: number) => post<Booking>(`/holds/${holdId}/confirm`),
  releaseHold: (holdId: number) => request<Hold>(`/holds/${holdId}`, { method: 'DELETE' }),
  joinWaitlist: (eventId: number, tickets: number) => post<WaitlistEntry>(`/events/${eventId}/waitlist`, { tickets }),
  myWaitlist: () => request<WaitlistEntry[]>('/waitlist/me'),
  leaveWaitlist: (entryId: number) => request<WaitlistEntry>(`/waitlist/${entryId}`, { method: 'DELETE' }),
  getTicket: (bookingId: number) => request<{ bookingId: number; code: string }>(`/bookings/${bookingId}/ticket`),
  checkIn: (code: string) => post<Booking>('/check-in', { code }),
  myBookings: () => request<Booking[]>('/bookings/me'),
  cancelBooking: (id: number) => post<Booking>(`/bookings/${id}/cancel`),
}

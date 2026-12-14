import { render as rtlRender, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router-dom'
import userEvent from '@testing-library/user-event'
import { aBooking, NOW } from '../../test/fixtures'
import { BookingCard } from './BookingCard'

/** The card links to its event, so it needs a router. */
const render = (ui: ReactElement) => rtlRender(<MemoryRouter>{ui}</MemoryRouter>)

describe('BookingCard', () => {
  it('shows the event, ticket count, total and status', () => {
    render(<BookingCard booking={aBooking()} now={NOW} onCancel={vi.fn()} />)

    expect(screen.getByText('Rock Night')).toBeInTheDocument()
    expect(screen.getByText(/2 tickets/i)).toBeInTheDocument()
    expect(screen.getByText('₹2,999')).toBeInTheDocument()
    expect(screen.getByText(/confirmed/i)).toBeInTheDocument()
  })

  it('offers a Cancel button for a cancellable booking', async () => {
    const onCancel = vi.fn()
    const booking = aBooking()
    render(<BookingCard booking={booking} now={NOW} onCancel={onCancel} />)

    await userEvent.click(screen.getByRole('button', { name: /cancel booking/i }))

    expect(onCancel).toHaveBeenCalledWith(booking)
  })

  it('hides Cancel for a booking that is already cancelled', () => {
    render(<BookingCard booking={aBooking({ status: 'cancelled' })} now={NOW} onCancel={vi.fn()} />)
    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument()
    expect(screen.getByText(/cancelled/i)).toBeInTheDocument()
  })

  it('hides Cancel once the event has started', () => {
    const booking = aBooking()
    render(<BookingCard booking={booking} now={new Date(booking.event.startsAt)} onCancel={vi.fn()} />)
    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument()
  })

  it('opens the QR ticket of a confirmed booking', async () => {
    const onShowTicket = vi.fn()
    const booking = aBooking()
    render(<BookingCard booking={booking} now={NOW} onCancel={vi.fn()} onShowTicket={onShowTicket} />)

    await userEvent.click(screen.getByRole('button', { name: /show ticket/i }))

    expect(onShowTicket).toHaveBeenCalledWith(booking)
  })

  it('has no QR ticket for a cancelled booking', () => {
    render(<BookingCard booking={aBooking({ status: 'cancelled' })} now={NOW} onCancel={vi.fn()} onShowTicket={vi.fn()} />)
    expect(screen.queryByRole('button', { name: /show ticket/i })).not.toBeInTheDocument()
  })

  it('marks a ticket used at the door as checked in, with no Cancel', () => {
    render(<BookingCard booking={aBooking({ checkedInAt: '2030-03-15T19:05:00.000Z' })} now={NOW} onCancel={vi.fn()} onShowTicket={vi.fn()} />)
    expect(screen.getByText(/checked in/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument()
  })
})

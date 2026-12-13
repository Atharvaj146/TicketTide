import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { aBooking, NOW } from '../test/fixtures'
import { BookingCard } from './BookingCard'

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
})

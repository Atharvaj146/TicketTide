import { render, screen } from '@testing-library/react'
import { dateParts } from '../../lib/format'
import { aBooking } from '../../test/fixtures'
import { CheckInResult } from './CheckInResult'

describe('CheckInResult', () => {
  it('shows an admitted ticket with the event and how many people to let in', () => {
    render(<CheckInResult outcome={{ kind: 'admitted', booking: aBooking({ tickets: 3, checkedInAt: '2030-03-15T19:05:00.000Z' }) }} />)

    expect(screen.getByRole('status')).toHaveTextContent(/admitted/i)
    expect(screen.getByText(/admit 3/i)).toBeInTheDocument()
    expect(screen.getByText('Rock Night')).toBeInTheDocument()
  })

  it('tells staff when a ticket was already used', () => {
    const checkedInAt = '2030-03-15T19:05:00.000Z'
    render(<CheckInResult outcome={{ kind: 'rejected', code: 'ALREADY_CHECKED_IN', message: 'This ticket has already been used.', checkedInAt }} />)

    expect(screen.getByRole('alert')).toHaveTextContent(/already used/i)
    expect(screen.getByText(new RegExp(dateParts(checkedInAt).time, 'i'))).toBeInTheDocument()
  })

  it('shows the reason for any other rejection', () => {
    render(<CheckInResult outcome={{ kind: 'rejected', code: 'INVALID_TICKET', message: 'This is not a valid TicketTide ticket.' }} />)

    expect(screen.getByRole('alert')).toHaveTextContent(/not a valid ticketTide ticket/i)
  })
})

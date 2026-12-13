import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { anEvent, NOW } from '../test/fixtures'
import { EventCard } from './EventCard'

const bookButton = () => screen.getByRole('button', { name: /book|sold out|event started/i })

describe('EventCard', () => {
  it('shows the event details', () => {
    render(<EventCard event={anEvent()} now={NOW} onBook={vi.fn()} />)

    expect(screen.getByRole('heading', { name: 'Rock Night' })).toBeInTheDocument()
    expect(screen.getByText('NSCI Dome, Mumbai')).toBeInTheDocument()
    expect(screen.getByText('₹1,499.50')).toBeInTheDocument()
    expect(screen.getByText(/25 seats left/i)).toBeInTheDocument()
  })

  it('books the chosen number of tickets', async () => {
    const onBook = vi.fn()
    const event = anEvent()
    render(<EventCard event={event} now={NOW} onBook={onBook} />)

    await userEvent.click(screen.getByRole('button', { name: /increase tickets/i }))
    await userEvent.click(screen.getByRole('button', { name: /increase tickets/i }))
    await userEvent.click(bookButton())

    expect(onBook).toHaveBeenCalledWith(event, 3)
  })

  it('keeps the ticket count between 1 and the seats left', async () => {
    render(<EventCard event={anEvent({ seatsAvailable: 2 })} now={NOW} onBook={vi.fn()} />)
    const increase = screen.getByRole('button', { name: /increase tickets/i })

    await userEvent.click(screen.getByRole('button', { name: /decrease tickets/i }))
    expect(screen.getByLabelText(/tickets selected/i)).toHaveTextContent('1')

    await userEvent.click(increase)
    await userEvent.click(increase)
    expect(screen.getByLabelText(/tickets selected/i)).toHaveTextContent('2')
    expect(increase).toBeDisabled()
  })

  it('disables booking when the event is sold out', () => {
    render(<EventCard event={anEvent({ seatsAvailable: 0 })} now={NOW} onBook={vi.fn()} />)
    expect(bookButton()).toBeDisabled()
    expect(bookButton()).toHaveTextContent(/sold out/i)
  })

  it('disables booking once the event has started', () => {
    const event = anEvent({ startsAt: '2029-12-31T20:00:00.000Z' })
    render(<EventCard event={event} now={NOW} onBook={vi.fn()} />)
    expect(bookButton()).toBeDisabled()
    expect(bookButton()).toHaveTextContent(/event started/i)
  })
})

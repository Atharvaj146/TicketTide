import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { anEvent, NOW } from '../../test/fixtures'
import { EventCard } from './EventCard'

const renderCard = (overrides = {}) =>
  render(
    <MemoryRouter>
      <EventCard event={anEvent(overrides)} now={NOW} />
    </MemoryRouter>,
  )

describe('EventCard', () => {
  it('shows the name, venue and price, and links to the event page', () => {
    renderCard()
    expect(screen.getByRole('heading', { name: 'Rock Night' })).toBeInTheDocument()
    expect(screen.getByText('NSCI Dome, Mumbai')).toBeInTheDocument()
    expect(screen.getByText('₹1,499.50')).toBeInTheDocument()
    expect(screen.getByRole('link')).toHaveAttribute('href', '/events/1')
  })

  it('shows how many seats are left', () => {
    renderCard({ seatsAvailable: 25 })
    expect(screen.getByText(/25 left/i)).toBeInTheDocument()
  })

  it('flags events that are selling fast', () => {
    renderCard({ seatsAvailable: 4 })
    expect(screen.getByText(/selling fast/i)).toBeInTheDocument()
  })

  it('marks sold-out events', () => {
    renderCard({ seatsAvailable: 0 })
    expect(screen.getByText(/sold out/i)).toBeInTheDocument()
  })

  it('marks events that have started', () => {
    renderCard({ startsAt: '2029-12-31T20:00:00.000Z' })
    expect(screen.getByText(/event started/i)).toBeInTheDocument()
  })
})

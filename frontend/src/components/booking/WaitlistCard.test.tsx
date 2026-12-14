import { render as rtlRender, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { aWaitlistEntry, NOW } from '../../test/fixtures'
import { WaitlistCard } from './WaitlistCard'

const render = (ui: ReactElement) => rtlRender(<MemoryRouter>{ui}</MemoryRouter>)

describe('WaitlistCard', () => {
  it('shows the place in line and lets the user leave while waiting', async () => {
    const onLeave = vi.fn()
    const entry = aWaitlistEntry({ position: 2, tickets: 2 })
    render(<WaitlistCard entry={entry} now={NOW} onLeave={onLeave} />)

    expect(screen.getByText('Rock Night')).toBeInTheDocument()
    expect(screen.getByText(/#2 in line/i)).toBeInTheDocument()
    expect(screen.getByText(/2 tickets/i)).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /leave waitlist/i }))
    expect(onLeave).toHaveBeenCalledWith(entry)
  })

  it('links an offer to checkout for its hold, with the time left', () => {
    const entry = aWaitlistEntry({
      status: 'offered',
      position: null,
      hold: { id: 9, expiresAt: '2030-01-01T10:29:30.000Z' },
    })
    render(<WaitlistCard entry={entry} now={NOW} onLeave={vi.fn()} />)

    expect(screen.getByText(/seats offered/i)).toBeInTheDocument()
    expect(screen.getByText('29:30')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /complete booking/i })).toHaveAttribute('href', '/checkout/1?hold=9&tickets=2')
    expect(screen.queryByRole('button', { name: /leave waitlist/i })).not.toBeInTheDocument()
  })

  it('treats an offer whose time has run out as missed', () => {
    const entry = aWaitlistEntry({ status: 'offered', position: null, hold: { id: 9, expiresAt: '2030-01-01T09:59:59.000Z' } })
    render(<WaitlistCard entry={entry} now={NOW} onLeave={vi.fn()} />)

    expect(screen.getByText(/offer missed/i)).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /complete booking/i })).not.toBeInTheDocument()
  })
})

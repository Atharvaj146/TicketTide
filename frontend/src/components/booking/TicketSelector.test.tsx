import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { anEvent, NOW } from '../../test/fixtures'
import { TicketSelector } from './TicketSelector'

const increase = () => screen.getByRole('button', { name: /increase tickets/i })
const decrease = () => screen.getByRole('button', { name: /decrease tickets/i })
const count = () => screen.getByLabelText(/tickets selected/i)
const total = () => screen.getByLabelText(/total price/i)
const action = () => screen.getByRole('button', { name: /continue|sold out|event started/i })

describe('TicketSelector', () => {
  it('starts at one ticket and shows its price as the total', () => {
    render(<TicketSelector event={anEvent({ price: 1499.5 })} now={NOW} onContinue={vi.fn()} />)
    expect(count()).toHaveTextContent('1')
    expect(total()).toHaveTextContent('₹1,499.50')
  })

  it('updates the total as tickets are added', async () => {
    render(<TicketSelector event={anEvent({ price: 1499.5 })} now={NOW} onContinue={vi.fn()} />)
    await userEvent.click(increase())
    expect(total()).toHaveTextContent('₹2,999')
  })

  it('keeps the count between 1 and the seats left', async () => {
    render(<TicketSelector event={anEvent({ seatsAvailable: 2 })} now={NOW} onContinue={vi.fn()} />)
    expect(decrease()).toBeDisabled()
    await userEvent.click(increase())
    expect(count()).toHaveTextContent('2')
    expect(increase()).toBeDisabled()
  })

  it('continues with the chosen number of tickets', async () => {
    const onContinue = vi.fn()
    render(<TicketSelector event={anEvent()} now={NOW} onContinue={onContinue} />)
    await userEvent.click(increase())
    await userEvent.click(increase())
    await userEvent.click(action())
    expect(onContinue).toHaveBeenCalledWith(3)
  })

  it('is disabled and says so when the event is sold out', () => {
    render(<TicketSelector event={anEvent({ seatsAvailable: 0 })} now={NOW} onContinue={vi.fn()} />)
    expect(action()).toBeDisabled()
    expect(action()).toHaveTextContent(/sold out/i)
  })

  it('is disabled once the event has started', () => {
    render(<TicketSelector event={anEvent({ startsAt: '2029-12-31T20:00:00.000Z' })} now={NOW} onContinue={vi.fn()} />)
    expect(action()).toBeDisabled()
    expect(action()).toHaveTextContent(/event started/i)
  })
})

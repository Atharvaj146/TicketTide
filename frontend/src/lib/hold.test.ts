import { describe, expect, it } from 'vitest'
import { holdCountdown } from './hold'

describe('holdCountdown', () => {
  const expiresAt = '2030-01-01T10:10:00.000Z'
  const at = (iso: string) => holdCountdown(expiresAt, new Date(iso))

  it('shows the time left as m:ss', () => {
    expect(at('2030-01-01T10:00:00.000Z')).toEqual({ expired: false, secondsLeft: 600, label: '10:00', urgent: false })
    expect(at('2030-01-01T10:09:05.000Z')).toMatchObject({ label: '0:55', secondsLeft: 55 })
  })

  it('rounds partial seconds up so the timer never shows 0:00 while still active', () => {
    expect(at('2030-01-01T10:09:59.400Z')).toMatchObject({ expired: false, label: '0:01' })
  })

  it('is urgent in the last minute', () => {
    expect(at('2030-01-01T10:09:00.000Z').urgent).toBe(true)
    expect(at('2030-01-01T10:08:59.000Z').urgent).toBe(false)
  })

  it('is expired at and after the expiry time', () => {
    expect(at('2030-01-01T10:10:00.000Z')).toEqual({ expired: true, secondsLeft: 0, label: '0:00', urgent: true })
    expect(at('2030-01-01T11:00:00.000Z').expired).toBe(true)
  })
})

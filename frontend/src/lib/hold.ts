export interface HoldCountdown {
  expired: boolean
  secondsLeft: number
  /** Time left as m:ss. */
  label: string
  /** True in the last minute, so the timer can draw attention. */
  urgent: boolean
}

/** Time left on a seat hold. Partial seconds round up, so an active hold never shows 0:00. */
export function holdCountdown(expiresAt: string, now: Date): HoldCountdown {
  const secondsLeft = Math.max(0, Math.ceil((new Date(expiresAt).getTime() - now.getTime()) / 1000))
  const minutes = Math.floor(secondsLeft / 60)
  const seconds = String(secondsLeft % 60).padStart(2, '0')
  return { expired: secondsLeft === 0, secondsLeft, label: `${minutes}:${seconds}`, urgent: secondsLeft <= 60 }
}

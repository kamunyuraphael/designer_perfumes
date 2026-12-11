import { useEffect, useState } from 'react'

export interface Countdown {
  done: boolean
  days: number
  hours: number
  minutes: number
  seconds: number
}

// Ticks once a second, so it is only used by the small countdown components
export function useCountdown(endsAt: string | null | undefined): Countdown | null {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!endsAt) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [endsAt])

  if (!endsAt) return null
  const left = Math.max(0, new Date(endsAt).getTime() - now)
  const total = Math.floor(left / 1000)
  return {
    done: left === 0,
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  }
}

const two = (n: number) => String(n).padStart(2, '0')

// "29d 04h 12m 08s", dropping the days once they reach zero
export const countdownText = (c: Countdown): string =>
  `${c.days > 0 ? `${c.days}d ` : ''}${two(c.hours)}h ${two(c.minutes)}m ${two(c.seconds)}s`

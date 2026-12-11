export const formatDate = (iso: string): string =>
  new Date(iso).toLocaleString('en-KE', { dateStyle: 'medium', timeStyle: 'short' })

// Kenyan numbers are often saved as 07XX XXX XXX, which wa.me needs as 2547XXXXXXXX
export const whatsappLink = (phone?: string): string | null => {
  if (!phone) return null
  let digits = phone.replace(/\D/g, '')
  if (digits.startsWith('0') && digits.length === 10) digits = `254${digits.slice(1)}`
  return digits.length >= 9 ? `https://wa.me/${digits}` : null
}

export const splitList = (text: string): string[] =>
  text
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)

export const formatKES = (amount: number): string => `KES ${amount.toLocaleString('en-KE')}`

// "until 31 Dec"
export const formatShortDate = (iso: string): string =>
  new Date(iso).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', timeZone: 'Africa/Nairobi' })

// "5 minutes ago", "3 days ago", then a date for anything older
export const timeAgo = (iso: string, now = Date.now()): string => {
  const seconds = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000))
  if (seconds < 60) return 'just now'
  const units: [number, string][] = [[60, 'minute'], [3600, 'hour'], [86400, 'day']]
  for (let i = units.length - 1; i >= 0; i--) {
    const [size, label] = units[i]
    if (seconds >= size) {
      const n = Math.floor(seconds / size)
      if (label === 'day' && n >= 30) break
      return `${n} ${label}${n === 1 ? '' : 's'} ago`
    }
  }
  return new Date(iso).toLocaleDateString('en-KE', { dateStyle: 'medium' })
}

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

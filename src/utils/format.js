const dateFormat = new Intl.DateTimeFormat('sv-SE', { day: 'numeric', month: 'long', year: 'numeric' })
const relativeFormat = new Intl.RelativeTimeFormat('sv-SE', { numeric: 'auto' })

export const formatPrice = value => value.toFixed(2).replace('.', ',') + ' kr'
export const formatDate = iso => dateFormat.format(new Date(iso))
export function fromNow(iso) {
  const days = Math.round((new Date(iso).getTime() - Date.now()) / 86400000)
  if (Math.abs(days) < 30) return relativeFormat.format(days, 'day')
  if (Math.abs(days) < 365) return relativeFormat.format(Math.round(days / 30), 'month')
  return relativeFormat.format(Math.round(days / 365), 'year')
}
export function today() {
  const day = new Intl.DateTimeFormat('sv-SE', { weekday: 'long' }).format(new Date())
  return day[0].toUpperCase() + day.slice(1)
}
export function isOpenNow() {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Stockholm', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date())
  const value = Object.fromEntries(parts.map(part => [part.type, part.value]))
  const weekend = value.weekday === 'Sat' || value.weekday === 'Sun'
  const minutes = Number(value.hour) * 60 + Number(value.minute)
  return minutes >= (weekend ? 9 : 7) * 60 && minutes < (weekend ? 17 : 19) * 60
}

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ')
}

export function formatDate(iso: string, locale: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-GB', { year: 'numeric', month: 'short', day: 'numeric' })
}

export function formatDateTime(iso: string, locale: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-GB', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function isoDay(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function todayISO(): string {
  return isoDay(new Date())
}

/** 6x7 grid of days covering the given month, weeks starting Saturday (ar) / Monday (en). */
export function monthGrid(year: number, month: number, weekStartsSaturday = true): Date[] {
  const first = new Date(year, month, 1)
  const offsetBase = weekStartsSaturday ? 6 : 1
  const lead = (first.getDay() - offsetBase + 7) % 7
  const start = new Date(year, month, 1 - lead)
  return Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i))
}

export function monthLabel(year: number, month: number, locale: string): string {
  return new Date(year, month, 1).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-GB', { month: 'long', year: 'numeric' })
}

export function weekdayLabels(locale: string, weekStartsSaturday = true): string[] {
  const base = weekStartsSaturday ? [6, 0, 1, 2, 3, 4, 5] : [1, 2, 3, 4, 5, 6, 0]
  return base.map((d) =>
    new Date(2024, 0, 7 + d).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'short' }),
  )
}

export function wordCount(text: string): number {
  const trimmed = text.trim()
  return trimmed ? trimmed.split(/\s+/).length : 0
}

export function readingMinutes(words: number): number {
  return Math.max(1, Math.round(words / 200))
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n))
}

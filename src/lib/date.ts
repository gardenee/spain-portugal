const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

export function todayISO(): string {
  const override = new URLSearchParams(location.search).get('today')
  if (override && /^\d{4}-\d{2}-\d{2}$/.test(override)) return override
  const d = new Date()
  return toISO(d)
}

export function toISO(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export function parse(date: string): Date {
  const [y, m, d] = date.slice(0, 10).split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(date: string, n: number): string {
  const d = parse(date)
  d.setDate(d.getDate() + n)
  return toISO(d)
}

export function diffDays(from: string, to: string): number {
  return Math.round((parse(to).getTime() - parse(from).getTime()) / 86_400_000)
}

export function dateRange(start: string, end: string): string[] {
  const out: string[] = []
  for (let d = start; d <= end; d = addDays(d, 1)) out.push(d)
  return out
}

export function weekday(date: string): string {
  return WEEKDAYS[parse(date).getDay()]
}

export function fmtMD(date: string): string {
  const d = parse(date)
  return `${d.getMonth() + 1}/${d.getDate()}`
}

export function fmtMDW(date: string): string {
  return `${fmtMD(date)}(${weekday(date)})`
}

export function fmtTime(datetime?: string): string | undefined {
  return datetime && datetime.length > 10 ? datetime.slice(11, 16) : undefined
}

export interface Project {
  key: string
  total: number
  stars: number[]
  main?: string
  packages: Record<string, number[]>
}

export type Mode = 'main' | 'existing' | 'all'

export const number = new Intl.NumberFormat('en-US').format
export const signed = new Intl.NumberFormat('en-US', { signDisplay: 'exceptZero' }).format
export const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)

const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const fullDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

export function dates(end: string) {
  const endTime = Date.parse(end)
  function ago(days: number, formatter = day) {
    return formatter.format(endTime - days * 86400000)
  }
  return {
    current: `${ago(27)} – ${ago(0, fullDate)}`,
    previous: `${ago(55)} – ${ago(28)}`,
    ticks: [ago(83), ago(55), ago(27), ago(0)],
    weeks: Array.from({ length: 12 }, (_, i) => `${ago(83 - i * 7)} – ${ago(77 - i * 7)}`)
  }
}

export function compare(weeks: number[]) {
  const prior = sum(weeks.slice(4, 8))
  const current = sum(weeks.slice(8))
  return { weeks, prior, current, change: current - prior }
}

function combine(series: number[][]) {
  const totals = Array<number>(12).fill(0)
  for (const weeks of series) {
    for (let i = 0; i < totals.length; i++) totals[i]! += weeks[i]!
  }
  return compare(totals)
}

export function activity(projects: Project[], mode: Mode = 'main') {
  const packages = projects.flatMap(({ main, packages }) => {
    if (mode === 'all') return Object.values(packages)
    if (!main) return []
    const weeks = packages[main]!
    return mode === 'existing' && !compare(weeks).prior ? [] : [weeks]
  })
  return {
    downloads: combine(packages),
    count: packages.length,
    stars: combine(projects.map(p => p.stars)),
    total: sum(projects.map(p => p.total))
  }
}

export function bars(weeks: number[]) {
  const max = Math.max(1, ...weeks)
  return weeks.map((value, i) => ({
    value,
    x: i * 19 + Math.floor(i / 4) * 6 + 2,
    height: value ? Math.max(2, 32 * value / max) : 1,
    opacity: !value || i < 4 ? 0.3 : i < 8 ? 0.5 : 1
  }))
}

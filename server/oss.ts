import { z } from 'zod'
import initial from './oss-seed.json'

const count = z.int().nonnegative()
const weeks = z.array(count).length(12)
const snapshot = z.object({
  end: z.iso.date(),
  totals: z.record(z.string(), count),
  projects: z.array(z.object({
    key: z.string(),
    total: count,
    stars: weeks,
    main: z.string().optional(),
    packages: z.record(z.string(), weeks)
  }))
})

let latest = snapshot.parse(initial)
let expires = 0

async function refresh() {
  try {
    const response = await fetch('https://raw.githubusercontent.com/onmax/onmax.me/oss-data/oss.json', {
      signal: AbortSignal.timeout(3000)
    })
    if (!response.ok) throw new Error(`OSS data returned ${response.status}`)
    const data = snapshot.parse(await response.json())
    if (data.end >= latest.end) latest = data
  } catch (error) {
    console.warn(`Using OSS data through ${latest.end}`, error)
  }
  expires = Date.now() + 3600000
}

// A new Worker waits for the data. Once it has some, the hourly refresh finishes after the reply. Requests never await
// each other's fetch, because one that is cut off would leave the rest waiting. The prerender has no waitUntil and waits.
export async function getActivity(event: { req: Request & { waitUntil?: (promise: Promise<unknown>) => void } }) {
  if (Date.now() < expires) return latest
  if (expires && event.req.waitUntil) {
    expires = Date.now() + 3600000
    event.req.waitUntil(refresh())
  } else {
    await refresh()
  }
  return latest
}

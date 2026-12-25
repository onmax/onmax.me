import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { mock, test } from 'node:test'

registerHooks({ load: (url, context, next) => next(url, url.endsWith('.json') ? { ...context, importAttributes: { type: 'json' } } : context) })

const seed = JSON.parse(readFileSync(new URL('../server/oss-seed.json', import.meta.url), 'utf8'))
const fresh = { ...seed, end: '2999-01-01' }
let instance = 0

const within = promise => Promise.race([promise, new Promise((_, reject) => setTimeout(reject, 100, new Error('still waiting for the upstream')))])

async function setup() {
  const calls = []
  mock.method(globalThis, 'fetch', () => new Promise(resolve => calls.push(() => resolve(Response.json(fresh)))))
  const { getActivity } = await import(`../server/oss.ts?${instance++}`)
  const ran = []
  const worker = { req: { waitUntil: promise => ran.push(promise) } }
  return { calls, getActivity, ran, worker }
}

test('an expired Worker answers with what it has while the refresh finishes behind the reply', async (t) => {
  t.after(() => mock.restoreAll())
  const { calls, getActivity, ran, worker } = await setup()
  const first = getActivity(worker)
  await new Promise(resolve => setImmediate(resolve))
  calls[0]()
  await first
  const now = Date.now()
  mock.method(Date, 'now', () => now + 3600001)
  assert.equal((await within(getActivity(worker))).end, fresh.end)
  assert.equal(calls.length, 2)
  await within(getActivity(worker))
  assert.equal(calls.length, 2)
  calls[1]()
  await Promise.all(ran)
})

test('the prerender has no waitUntil and still waits for the data', async (t) => {
  t.after(() => mock.restoreAll())
  const { calls, getActivity } = await setup()
  const reply = getActivity({ req: {} })
  await new Promise(resolve => setImmediate(resolve))
  calls[0]()
  assert.equal((await reply).end, fresh.end)
})

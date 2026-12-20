import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatDate } from '../app/utils/date.ts'

test('post dates keep the published day west of UTC', () => {
  process.env.TZ = 'America/Los_Angeles'
  assert.equal(formatDate('2026-01-01'), 'Jan 1, 2026')
  assert.equal(formatDate('2026-06-15', 'long'), 'June 15, 2026')
})

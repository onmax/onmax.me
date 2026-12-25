import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'

const drawings = [
  ...readdirSync('public/images/work').filter(name => name.endsWith('-illustration.svg')).map(name => `public/images/work/${name}`),
  'public/images/thailand/map.svg'
]

test('every drawing stops moving after a few cycles and keeps its last frame', () => {
  assert.equal(drawings.length, 7)
  for (const file of drawings) {
    const animations = [...readFileSync(file, 'utf8').matchAll(/ animation: ([^;]+);/g)].map(match => match[1]).filter(animation => animation !== 'none !important')
    assert.ok(animations.length, file)
    for (const animation of animations) {
      assert.doesNotMatch(animation, /infinite/, file)
      assert.match(animation, / \d+ forwards$/, file)
    }
  }
})

test('a dash animation ends a whole dash period further along, so its last frame is its first', () => {
  for (const file of drawings) {
    const svg = readFileSync(file, 'utf8')
    const distance = Number(svg.match(/@keyframes work-dash \{ to \{ stroke-dashoffset: (?:var\(--dash, )?(-\d+)/)[1])
    for (const [tag] of svg.matchAll(/<[^>]*class="motion-dash"[^>]*>/g)) {
      const period = tag.match(/stroke-dasharray="([\d ]+)"/)[1].split(' ').reduce((sum, length) => sum + Number(length), 0)
      assert.equal(Math.abs(Number(tag.match(/--dash:(-\d+)/)?.[1] ?? distance)) % period, 0, `${file} ${tag}`)
    }
  }
})

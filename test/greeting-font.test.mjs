import assert from 'node:assert/strict'
import { test } from 'node:test'
import { greetingFont } from '../modules/greeting-font.ts'
import { greeting } from '../shared/greeting.ts'

const parse = code => JSON.parse(code.match(/^const font = (.*)$/m)[1])

test('the header font keeps the strokes of the greeting and nothing else', async () => {
  const font = parse(await greetingFont(greeting))
  assert.deepEqual(Object.keys(font.glyphData).sort(), [...new Set(greeting.replaceAll(' ', ''))].sort())
  assert.equal(font.glyphDataById, undefined)
  assert.equal(font.fullFontUrl, undefined)
})

test('a letter without strokes stops the build', async () => {
  await assert.rejects(greetingFont('Hola 日'), /no strokes for 日/)
})

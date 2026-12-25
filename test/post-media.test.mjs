import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import sharp from 'sharp'
import { renderPost } from '../modules/posts/render.ts'

const source = `---
title: Media
---

![A wide shot](/shots/wide.png)

![A small one](/shots/small.png)

::compare
:::screenshot{src="/shots/before.png" alt="Before"}
:::
:::screenshot{src="/shots/after.png" alt="After"}
:::
::
`

test('a post picture gets a smaller copy and zoom keeps the original', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'post-media-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const image = width => sharp({ create: { width, height: width / 2, channels: 3, background: '#445' } }).png().toBuffer()
  await mkdir(join(root, 'public/shots'), { recursive: true })
  await sharp(await image(1600)).toFile(join(root, 'public/shots/wide.png'))
  await sharp(await image(1600)).toFile(join(root, 'public/shots/before.png'))
  await sharp(await image(1600)).toFile(join(root, 'public/shots/after.png'))
  await sharp(await image(300)).toFile(join(root, 'public/shots/small.png'))
  const out = join(root, 'out')

  const { html } = await renderPost(source, 'media', { source: join(root, 'public'), out })
  const images = html.match(/<img [^>]*>/g)
  assert.match(images[0], /src="\/w1248\/shots\/wide\.webp" data-zoom-src="\/shots\/wide\.png"/)
  assert.match(images[1], /src="\/shots\/small\.png"/)
  assert.doesNotMatch(images[1], /data-zoom-src/)
  assert.match(images[2], /src="\/w1000\/shots\/before\.webp" data-zoom-src="\/shots\/before\.png"/)
  assert.match(images[3], /src="\/w1000\/shots\/after\.webp" data-zoom-src="\/shots\/after\.png"/)
  assert.equal((await sharp(join(out, 'w1248/shots/wide.webp')).metadata()).width, 1248)
  assert.ok((await stat(join(out, 'w1000/shots/before.webp'))).size < (await stat(join(root, 'public/shots/wide.png'))).size)
})

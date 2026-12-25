import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderPost } from '../modules/posts/render.ts'

const source = `---
title: Media
---

![A photo](/images/a.webp)

::carousel
:::slide
![A slide](/images/b.webp)
:::
::
`

test('photos load as the reader scrolls', async () => {
  const { html } = await renderPost(source, 'media')
  const images = html.match(/<img [^>]*>/g)
  assert.equal(images.length, 2)
  for (const image of images) assert.match(image, /loading="lazy" decoding="async"/)
})

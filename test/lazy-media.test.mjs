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

test('a carousel loads its photos once it is near and retries failed ones, and a page without one ships no script', async () => {
  const withCarousel = await renderPost(source, 'media')
  const [script] = withCarousel.scripts.filter(script => script.includes('__carouselPhotos'))
  assert.ok(script)
  assert.match(script, /addEventListener\('online'/)
  const without = await renderPost('---\ntitle: Plain\n---\n\n![A photo](/images/a.webp)\n', 'plain')
  assert.equal(without.scripts.filter(script => script.includes('__carouselPhotos')).length, 0)
})

test('a video downloads nothing until it is played', async () => {
  const { html } = await renderPost('---\ntitle: Media\n---\n\n![A demo](/demo.mp4){width=1360 height=850 poster="/demo.webp"}\n', 'media')
  assert.match(html.match(/<video [^>]*>/)[0], /preload="none"/)
})

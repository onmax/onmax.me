import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { renderGuides, renderPosts } from '../modules/posts/render.ts'

test('dot-prefixed files stay out of public posts and guides', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'hidden-pages-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const dir = join(root, 'content/posts')
  await mkdir(dir, { recursive: true })
  await mkdir(join(root, 'app/components/OgImage'), { recursive: true })
  await mkdir(join(root, 'public'))
  await writeFile(join(root, 'app/components/OgImage/Post.takumi.vue'), '<div />')
  await writeFile(join(root, 'public/me.webp'), 'avatar')
  const source = '---\ntitle: Page\ndescription: Example\nlang: en\n---\n'
  await writeFile(join(dir, '.draft.md'), source)
  await writeFile(join(dir, 'v1.2.md'), source)

  assert.deepEqual((await renderPosts(dir)).map(post => post.path), ['/posts/v1.2'])
  assert.deepEqual((await renderGuides(dir)).map(guide => guide.path), ['/v1.2'])
})

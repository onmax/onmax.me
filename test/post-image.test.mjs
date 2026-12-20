import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { renderPosts } from '../modules/posts/render.ts'

test('replacing the avatar refreshes post images with and without a cover', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'post-images-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const posts = join(root, 'content/posts')
  await mkdir(posts, { recursive: true })
  await mkdir(join(root, 'app/components/OgImage'), { recursive: true })
  await mkdir(join(root, 'public'))
  await writeFile(join(root, 'app/components/OgImage/Post.takumi.vue'), '<img src="/me.webp">')
  await writeFile(join(root, 'public/cover.webp'), 'cover')
  await writeFile(join(posts, 'plain.md'), '---\ntitle: Plain\n---\n')
  await writeFile(join(posts, 'covered.md'), '---\ntitle: Covered\ncover: /cover.webp\n---\n')

  const versions = async () => Object.fromEntries((await renderPosts(posts)).map(post => [post.title, post.ogVersion]))
  await writeFile(join(root, 'public/me.webp'), 'first')
  const before = await versions()
  await writeFile(join(root, 'public/me.webp'), 'second')
  const after = await versions()
  assert.notEqual(after.Plain, before.Plain)
  assert.notEqual(after.Covered, before.Covered)

  await writeFile(join(root, 'public/cover.webp'), 'new cover')
  const replaced = await versions()
  assert.equal(replaced.Plain, after.Plain)
  assert.notEqual(replaced.Covered, after.Covered)
})

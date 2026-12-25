import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { runWithNuxtContext } from '@nuxt/kit'
import posts from '../modules/posts/index.ts'

test('every page loads the motion runtime from one shared file instead of carrying it', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'comark-runtimes-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  await mkdir(join(root, 'content/posts'), { recursive: true })
  await mkdir(join(root, 'content/guides'))
  await mkdir(join(root, 'app/components/OgImage'), { recursive: true })
  await mkdir(join(root, 'public'))
  await writeFile(join(root, 'app/components/OgImage/Post.takumi.vue'), '<div />')
  await writeFile(join(root, 'public/me.webp'), 'avatar')
  await writeFile(join(root, 'content/posts/a.md'), '---\ntitle: A\n---\nText only.\n')
  await writeFile(join(root, 'content/posts/b.md'), '---\ntitle: B\n---\nMore text.\n')

  const hooks = {}
  const nuxt = {
    options: {
      rootDir: root,
      buildDir: join(root, '.nuxt'),
      app: { buildAssetsDir: '/_nuxt/' },
      nitro: {},
      build: { templates: [] },
      typescript: {},
      vite: {},
      watch: [],
      serverHandlers: [],
      _modules: [],
      _installedModules: [],
      modules: []
    },
    hook: (name, hook) => { hooks[name] = hook },
    callHook: async () => {}
  }
  await runWithNuxtContext(nuxt, () => posts({}, nuxt))

  const items = JSON.parse((await nuxt.options.nitro.virtual['#posts']()).replace('export default ', ''))
  const [{ runtimes }, other] = items
  assert.equal(runtimes.length, 1)
  assert.match(runtimes[0], /^\/_nuxt\/comark\/[0-9a-f]{16}\.js$/)
  assert.deepEqual(other.runtimes, runtimes)
  assert.ok(!JSON.stringify(items).includes('__comarkMotion'))
  assert.deepEqual(items.map(post => post.scripts), [[], []])

  const { dir, baseURL, maxAge } = nuxt.options.nitro.publicAssets.find(asset => asset.baseURL === '/_nuxt/comark')
  assert.equal(baseURL, '/_nuxt/comark')
  assert.equal(maxAge, 31536000)
  await hooks['nitro:build:before']()
  const [file] = await readdir(dir)
  assert.equal(`/_nuxt/comark/${file}`, runtimes[0])
  assert.ok((await readFile(join(dir, file), 'utf8')).includes('__comarkMotion'))
})

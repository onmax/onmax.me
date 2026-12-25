import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import lazyUi, { layers } from '../modules/lazy-ui.ts'
import { importWithStyles } from '../app/utils/importWithStyles.ts'

const kit = '/app/node_modules/@vite-hub/kit/dist/styles'
const generated = [
  layers,
  `@import "${kit}/tokens.css" layer(theme);`,
  `@import "${kit}/default.scoped.css" layer(kit);`,
  '@import "/app/node_modules/@vite-hub/ui/dist/styles/core.css";'
]
const uiPlugin = { src: '/app/node_modules/@vite-hub/ui/dist/runtime/nuxt-plugin.js' }
const otherPlugin = { src: '/app/app/plugins/other.ts' }

async function resolveApp(t, { lines = generated, css = true, plugins = [uiPlugin] } = {}) {
  const dir = await mkdtemp(join(tmpdir(), 'lazy-ui-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const file = join(dir, '.nuxt/vitehub/ui.css')
  await mkdir(join(dir, '.nuxt/vitehub'), { recursive: true })
  await writeFile(file, lines.join('\n') + '\n')
  const hooks = {}
  const options = { css: [...css ? [file] : [], '~/assets/css/main.css'], plugins: [...plugins.map(({ src }) => src), otherPlugin.src] }
  const nuxt = { options, hook: (name, hook) => void (hooks[name] = hook) }
  await lazyUi({}, nuxt)
  const app = { plugins: nuxt.options.plugins.map(src => ({ src })) }
  return {
    app,
    nuxt,
    run: () => {
      hooks.ready()
      hooks['app:resolve'](app)
    }
  }
}

test('pages skip the ViteHub UI plugin and global styles that only the markshape demo uses', async (t) => {
  const { app, nuxt, run } = await resolveApp(t)
  run()
  assert.deepEqual(app.plugins, [otherPlugin])
  assert.deepEqual(nuxt.options.css, ['~/assets/css/main.css'])
})

test('the build fails when vite-hub no longer adds the plugin or the stylesheet', async (t) => {
  await assert.rejects(async () => (await resolveApp(t, { plugins: [] })).run(), /found 0 and 1/)
  await assert.rejects(async () => (await resolveApp(t, { css: false })).run(), /found 1 and 0/)
  await assert.rejects(async () => (await resolveApp(t, { plugins: [uiPlugin, { src: '/app/node_modules/@vite-hub/ui/other.js' }] })).run(), /found 2 and 1/)
})

test('the build fails when vite-hub changes the styles that main.css and the demo copy', async (t) => {
  await assert.rejects(async () => (await resolveApp(t, { lines: generated.with(0, '@layer theme, base, kit, utilities;') })).run(), /different styles/)
  await assert.rejects(async () => (await resolveApp(t, { lines: generated.slice(0, 3) })).run(), /different styles/)
  await assert.rejects(async () => (await resolveApp(t, { lines: [...generated, '@import "/extra.css";'] })).run(), /different styles/)
})

test('main.css starts with the layer order and kit tokens that vite-hub generates', async () => {
  const [layer, tokens] = (await readFile(new URL('../app/assets/css/main.css', import.meta.url), 'utf8')).split('\n')
  assert.equal(layer, generated[0])
  assert.equal(tokens, '@import "@vite-hub/kit/styles/tokens.css" layer(theme);')
})

test('a demo whose stylesheet fails to load is not mounted', async () => {
  const listeners = new Set()
  globalThis.window = {
    addEventListener: (_, f) => listeners.add(f),
    removeEventListener: (_, f) => listeners.delete(f)
  }
  const demo = {}
  assert.equal(await importWithStyles(async () => demo), demo)
  const failed = new Error('Unable to preload CSS')
  const loadFailing = async () => {
    for (const f of listeners) f({ payload: failed })
    return demo
  }
  await assert.rejects(importWithStyles(loadFailing), failed)
  assert.equal(listeners.size, 0)
  delete globalThis.window
})

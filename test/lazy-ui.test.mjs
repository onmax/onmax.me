import assert from 'node:assert/strict'
import { test } from 'node:test'
import lazyUi from '../modules/lazy-ui.ts'

test('pages skip the ViteHub UI plugin and global styles that only the markshape demo uses', async () => {
  const hooks = {}
  const nuxt = {
    options: { css: ['/app/.nuxt/vitehub/ui.css', '~/assets/css/main.css'], _modules: [], _installedModules: [], modules: [] },
    hook: (name, hook) => { hooks[name] = hook },
    callHook: async () => {}
  }
  await lazyUi({}, nuxt)
  const app = { plugins: [{ src: '/app/node_modules/@vite-hub/ui/dist/runtime/nuxt-plugin.js' }, { src: '/app/app/plugins/other.ts' }] }
  hooks['app:resolve'](app)
  assert.deepEqual(app.plugins.map(({ src }) => src), ['/app/app/plugins/other.ts'])
  assert.deepEqual(nuxt.options.css, ['~/assets/css/main.css'])
})

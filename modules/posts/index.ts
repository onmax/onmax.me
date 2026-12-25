import { createHash } from 'node:crypto'
import { mkdirSync, readdirSync } from 'node:fs'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { addServerHandler, addServerTemplate, addTypeTemplate, createResolver, defineNuxtModule } from '@nuxt/kit'
import { isPage, renderGuides, renderPosts } from './render.ts'

// Posts are Markdown in content/posts, rendered with Comark when the app builds and served as `#posts` to the
// server routes. Guides in content/guides render the same way as `#guides`, each at /<file name> with its source
// at /<file name>.md. Editing either restarts the dev server so it renders again. Screenshots in posts get a smaller copy
// (see ./images.ts), written while the posts render and served from /w<width>.
// Comark's motion runtime, which every page shares, is written once to <buildAssetsDir>/comark/<hash>.js, where Nitro
// serves it as an immutable public asset. A page's `runtimes` are the URLs it loads.
export default defineNuxtModule({
  meta: { name: 'posts' },
  setup(_, nuxt) {
    const { resolve } = createResolver(nuxt.options.rootDir)
    const render = createResolver(import.meta.url).resolve('./render')
    const smaller = join(nuxt.options.buildDir, 'post-images')
    mkdirSync(smaller, { recursive: true })
    nuxt.options.nitro.publicAssets = [...nuxt.options.nitro.publicAssets ?? [], { dir: smaller, baseURL: '/' }]
    const sources = [
      { name: '#posts', type: 'Post', dir: resolve('content/posts'), load: (dir: string) => renderPosts(dir, smaller) },
      { name: '#guides', type: 'Guide', dir: resolve('content/guides'), load: renderGuides }
    ]

    const runtimes = join(nuxt.options.buildDir, 'comark')
    const baseURL = `${nuxt.options.app.buildAssetsDir}comark`
    const files = new Map<string, string>()
    nuxt.options.nitro.publicAssets.push({ dir: runtimes, baseURL, maxAge: 60 * 60 * 24 * 365 })
    // Nuxt clears its build directory after the modules run, so the pages render, and their files are written, as Nitro starts to bundle
    const rendered = sources.map(({ dir, load }) => {
      let items: Promise<{ runtimes: string[] }[]> | undefined
      return () => items ??= load(dir).then(list => list.map(item => ({
        ...item,
        runtimes: item.runtimes.map((code) => {
          const file = `${createHash('sha256').update(code).digest('hex').slice(0, 16)}.js`
          files.set(file, code)
          return `${baseURL}/${file}`
        })
      })))
    })
    nuxt.hook('nitro:build:before', async () => {
      await Promise.all(rendered.map(render => render()))
      await rm(runtimes, { recursive: true, force: true })
      await mkdir(runtimes, { recursive: true })
      await Promise.all([...files].map(([file, code]) => writeFile(join(runtimes, file), code)))
    })

    for (const [index, { name, type, dir }] of sources.entries()) {
      nuxt.options.watch.push(dir)
      addServerTemplate({
        filename: name,
        getContents: async () => `export default ${JSON.stringify(await rendered[index]!())}`
      })
      addTypeTemplate({
        filename: `types/${name.slice(1)}.d.ts`,
        getContents: () => `declare module '${name}' {
  const items: import(${JSON.stringify(render)}).${type}[]
  export default items
}`
      }, { nitro: true, nuxt: true })
    }

    for (const file of readdirSync(resolve('content/guides')).filter(isPage)) {
      addServerHandler({ route: `/${file}`, method: 'get', handler: resolve('server/guide-markdown') })
    }
  }
})

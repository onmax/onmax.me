import { mkdirSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { addServerHandler, addServerTemplate, addTypeTemplate, createResolver, defineNuxtModule } from '@nuxt/kit'
import { isPage, renderGuides, renderPosts } from './render.ts'

// Posts are Markdown in content/posts, rendered with Comark when the app builds and served as `#posts` to the
// server routes. Guides in content/guides render the same way as `#guides`, each at /<file name> with its source
// at /<file name>.md. Editing either restarts the dev server so it renders again. Screenshots in posts get a smaller copy
// (see ./images.ts), written while the posts render and served from /w<width>.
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

    for (const { name, type, dir, load } of sources) {
      nuxt.options.watch.push(dir)
      addServerTemplate({
        filename: name,
        getContents: async () => `export default ${JSON.stringify(await load(dir))}`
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

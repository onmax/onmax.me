import { readFileSync } from 'node:fs'
import { defineNuxtModule } from '@nuxt/kit'

export const layers = '@layer theme, base, kit, comark, components, utilities;'

// What vite-hub/nuxt writes to ui.css. main.css keeps the first two lines for every page; markshape/Demo.vue imports
// the other two where the demo renders.
const generated = [
  layers,
  /^@import ".+\/@vite-hub\/kit\/dist\/styles\/tokens\.css" layer\(theme\);$/,
  /^@import ".+\/@vite-hub\/kit\/dist\/styles\/default\.scoped\.css" layer\(kit\);$/,
  /^@import ".+\/@vite-hub\/ui\/dist\/styles\/core\.css";$/
]

// vite-hub/nuxt adds the ViteHub UI plugin and the kit styles to every page. Only the markshape demo uses them, and it
// imports its own styles, so the other pages skip about 135 KB of JavaScript and 225 KB of CSS. A vite-hub update that
// moves either one fails the build here instead of quietly bringing that weight back.
export default defineNuxtModule({
  meta: { name: 'lazy-ui' },
  setup(_, nuxt) {
    const isPlugin = ({ src }: { src: string }) => src.includes('/@vite-hub/ui/')
    const isStyles = (file: string) => file.endsWith('vitehub/ui.css')
    nuxt.hook('ready', () => {
      const plugins = nuxt.options.plugins.map(plugin => typeof plugin === 'string' ? { src: plugin } : plugin).filter(isPlugin)
      const styles = nuxt.options.css.filter(isStyles)
      if (plugins.length !== 1 || styles.length !== 1) {
        throw new Error(`modules/lazy-ui.ts expects one @vite-hub/ui plugin and one vitehub/ui.css from vite-hub, found ${plugins.length} and ${styles.length}. `
          + 'Update the module, or delete it if vite-hub can now turn them off.')
      }
      const lines = readFileSync(styles[0]!, 'utf8').trim().split('\n')
      if (lines.length !== generated.length || lines.some((line, i) => !(generated[i] instanceof RegExp ? generated[i].test(line) : generated[i] === line))) {
        throw new Error(`vite-hub wrote different styles to ${styles[0]}. Update the layer order and kit tokens in app/assets/css/main.css `
          + 'and the imports in app/components/markshape/Demo.vue, then update `generated` in modules/lazy-ui.ts.')
      }
    })
    nuxt.hook('app:resolve', (app) => {
      app.plugins = app.plugins.filter(plugin => !isPlugin(plugin))
      nuxt.options.css = nuxt.options.css.filter(file => !isStyles(file))
    })
  }
})

import { defineNuxtModule } from '@nuxt/kit'

// vite-hub/nuxt adds the ViteHub UI plugin and the kit styles to every page. Only the markshape demo uses them, and it
// imports its own styles, so the other pages skip about 135 KB of JavaScript and 225 KB of CSS.
export default defineNuxtModule({
  meta: { name: 'lazy-ui' },
  setup(_, nuxt) {
    nuxt.hook('app:resolve', (app) => {
      app.plugins = app.plugins.filter(({ src }) => !src.includes('/@vite-hub/ui/'))
      nuxt.options.css = nuxt.options.css.filter(file => !file.endsWith('vitehub/ui.css'))
    })
  }
})

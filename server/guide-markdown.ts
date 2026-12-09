import { defineEventHandler } from 'nuxt/server'
import guides from '#guides'

// /thailand.md returns the guide at /thailand as Markdown, the page the Ask AI prompt tells chat apps to read
export default defineEventHandler((event) => {
  const guide = guides.find(guide => `${guide.path}.md` === event.url.pathname)!
  return new Response(guide.markdown, { headers: { 'content-type': 'text/markdown; charset=utf-8' } })
})

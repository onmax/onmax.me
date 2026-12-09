import { createError, defineEventHandler, getRouterParam } from 'nuxt/server'
import guides from '#guides'

export default defineEventHandler((event) => {
  const guide = guides.find(guide => guide.path === `/${getRouterParam(event, 'slug')}`)
  if (!guide) throw createError({ status: 404, statusText: 'Guide not found' })
  return guide
})

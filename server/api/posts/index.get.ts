import { defineEventHandler } from 'nuxt/server'
import posts from '#posts'

export default defineEventHandler(() =>
  posts.map(({ html: _html, scripts: _scripts, runtimes: _runtimes, ...meta }) => meta)
)

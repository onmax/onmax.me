import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { extname } from 'node:path'
import { test } from 'node:test'

const source = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8')
const rules = []
for (const line of source.split('\n')) {
  if (!line.trim() || line.startsWith('#')) continue
  if (/^\S/.test(line)) rules.push({ re: new RegExp(`^${line.trim().replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`), headers: [] })
  else rules.at(-1).headers.push(line.trim().split(/:\s*/, 2))
}

// Cloudflare adds the headers of every matching rule, and `! Name` takes a header away again
function cacheControl(path) {
  let value
  for (const { re, headers } of rules) {
    if (!re.test(path)) continue
    for (const [name, v] of headers) {
      if (name.toLowerCase() === '! cache-control') value = undefined
      else if (name.toLowerCase() === 'cache-control') value = v
    }
  }
  return value
}

const files = dir => readdirSync(new URL(`../public/${dir}/`, import.meta.url), { recursive: true }).filter(file => extname(file)).map(file => `/${dir}/${file}`)

test('images, logos, audio and the post video are served from cache for a day, without the stale-while-revalidate that makes Safari download them again', () => {
  const media = [...files('images'), ...files('logos'), ...files('audio'), '/posts/drop-inbox.mp4', '/posts/drop-inbox.webp', '/w1248/images/posts/beaf-hero-after.webp', '/w1000/images/posts/beaf-hero-after.webp'].filter(p => p !== '/images/thailand/og.jpg')
  assert.ok(media.length > 80)
  for (const path of media) assert.equal(cacheControl(path), 'public, max-age=86400', path)
})

test('pages, payloads, text files, social images and Nitro rules keep their headers', () => {
  for (const path of ['/', '/oss', '/thailand', '/posts/wheres-the-beaf', '/oss/_payload.json', '/thailand.md', '/api/oss', '/robots.txt', '/sitemap.xml', '/llms.txt', '/maxi-og-image.png', '/hire-og.png', '/me.webp', '/_nuxt/entry.js', '/_og/s/o_x.png']) assert.equal(cacheControl(path), undefined, path)
  assert.equal(cacheControl('/images/thailand/og.jpg'), 'public, max-age=0, must-revalidate')
  // a `/* ` rule makes Nitro leave the immutable /_nuxt rules out of the built _headers
  assert.doesNotMatch(source, /^\/\* /m)
})

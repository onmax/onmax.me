// Renders content/posts/*.md to HTML with Comark at build time, so the Worker ships HTML strings and no parser or Shiki.
import { createHash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { renderHtmlFromDocument } from '@comark/html'
import { parseMarkdown } from 'comark'
import comarkUi from 'comark-ui/html'
import { createLazyHighlighter } from 'comark-ui/shiki'

export interface Post {
  path: string
  title: string
  description?: string
  publishedAt?: string
  // Shown under the title in the post's OG image; posts without one get the default OG design
  cover?: string
  // Changes when the OG template or the cover does, see ogVersion below
  ogVersion: string
  html: string
  scripts: string[]
}

// Shiki loads only the grammars the posts' fences use; a fence in another language stays plain.
const shiki = createLazyHighlighter({
  languages: {
    bash: () => import('shiki/langs/bash.mjs'),
    css: () => import('shiki/langs/css.mjs'),
    javascript: () => import('shiki/langs/javascript.mjs'),
    markdown: () => import('shiki/langs/markdown.mjs'),
    svelte: () => import('shiki/langs/svelte.mjs'),
    tsx: () => import('shiki/langs/tsx.mjs'),
    typescript: () => import('shiki/langs/typescript.mjs'),
    vue: () => import('shiki/langs/vue.mjs')
  },
  aliases: { js: 'javascript', ts: 'typescript', sh: 'bash', md: 'markdown' },
  themes: {
    light: () => import('shiki/themes/github-light.mjs'),
    dark: () => import('shiki/themes/github-dark.mjs')
  }
})

// Every comark-ui block, minus the plugins that restyle plain Markdown the posts already have: app/assets/css/main.css
// styles the article text (typeset), and @mentions, link favicons and heading anchors stay plain (chips, github
// references, links).
const ui = () => comarkUi({ shiki, typeset: false, chips: false, links: false, github: { references: false } })
const components = {
  ...ui().components,
  'inbox-watch': () => `<iframe src="/posts/inbox-watch.html" title="How a Drop vote gets back to Claude Code"
    loading="lazy" style="display:block;width:100%;aspect-ratio:7/9;border:0"></iframe>`,
  // The post page mounts app/components/markshape/Demo.vue here. The picture is what shows until then, and without JavaScript.
  'markshape-demo': () => `<div class="live-demo" data-live="markshape-demo"><img class="live-fallback"
    src="/images/posts/markshape-trail-card.webp" width="440" height="495" loading="lazy"
    alt="A trail card for Marmot Ridge Loop at sunset over a mountain lake. A Markdown list becomes three columns with icons: a 9 km alpine loop, a 640 m rocky climb and bold summit marmots. The quote “Hide your trail mix.” appears in handwriting beside a marmot holding a bag of snacks."></div>`
}
const plugins = () => ui().plugins

// Comark's runtimes (zoom, carousel, annotate's copy button) come inline as <script> tags, which v-html never runs.
// They're pulled out here and the page adds them to its head; each one starts once per page and ignores a second run.
const splitScripts = (html: string) => {
  const scripts: string[] = []
  const body = html.replace(/<script>([\s\S]*?)<\/script>/g, (_, code: string) => {
    scripts.push(code)
    return ''
  })
  return { body, scripts }
}

const date = (value: unknown) =>
  value instanceof Date ? value.toISOString().slice(0, 10) : typeof value === 'string' ? value : undefined

// `file` names the source in errors, such as content/posts/nimiq-icons.md
async function render(source: string, file: string) {
  const document = await parseMarkdown(source, { plugins: plugins() })
  const frontmatter = document.frontmatter as Record<string, unknown>
  const { title } = frontmatter
  if (typeof title !== 'string') throw new Error(`${file} needs a title in its frontmatter.`)
  const issues = (document.meta as { issues?: string[] }).issues ?? []
  if (issues.length) throw new Error(`${file}:\n${issues.join('\n')}`)
  return { title, frontmatter, ...splitScripts(await renderHtmlFromDocument(document, { components })) }
}

export async function renderPost(source: string, slug: string): Promise<Post> {
  const { title, frontmatter: { description, publishedAt, cover }, body, scripts } = await render(source, `content/posts/${slug}.md`)
  return {
    // Nuxt Content lowercased paths, so old links such as /posts/the-evolution-of-nimiq-ui keep working
    path: `/posts/${slug.toLowerCase()}`,
    title,
    description: typeof description === 'string' ? description : undefined,
    publishedAt: date(publishedAt),
    cover: typeof cover === 'string' ? cover : undefined,
    ogVersion: '',
    html: body,
    scripts
  }
}

// nuxt-og-image names each OG image after its props, and Cloudflare caches /_og/s/ for a year, so a new template
// design or a replaced cover would keep serving the old image. The page passes this hash as the image's cacheKey,
// which goes into the name.
async function ogVersion(root: string, post: Post) {
  const hash = createHash('sha256').update(await readFile(join(root, 'app/components/OgImage/Post.takumi.vue')))
  if (post.cover) hash.update(await readFile(join(root, 'public', post.cover)))
  return hash.digest('hex').slice(0, 12)
}

export async function renderPosts(dir: string): Promise<Post[]> {
  const root = join(dir, '../..')
  const files = (await readdir(dir)).filter(file => file.endsWith('.md'))
  const posts = await Promise.all(files.map(async (file) => {
    const post = await renderPost(await readFile(join(dir, file), 'utf8'), file.slice(0, -3))
    return { ...post, ogVersion: await ogVersion(root, post) }
  }))
  return posts.sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''))
}

// A guide is one page in one language, at /<file name>, such as content/guides/thailand.md at /thailand
export interface Guide {
  path: string
  lang: 'en' | 'es'
  title: string
  description: string
  // The source without frontmatter, served at <path>.md for the chat apps the page's Ask AI menu opens
  markdown: string
  html: string
  scripts: string[]
}

export async function renderGuides(dir: string): Promise<Guide[]> {
  const files = (await readdir(dir)).filter(file => file.endsWith('.md'))
  return Promise.all(files.map(async (file) => {
    const source = await readFile(join(dir, file), 'utf8')
    const { title, frontmatter, body, scripts } = await render(source, `content/guides/${file}`)
    const { description, lang } = frontmatter as Partial<Guide>
    if (!description || !lang) throw new Error(`content/guides/${file} needs a description and lang in its frontmatter.`)
    return {
      path: `/${file.slice(0, -3)}`,
      lang,
      title,
      description,
      markdown: `# ${title}\n\n${source.replace(/^---\n[\s\S]*?\n---\n/, '').trim()}\n`,
      html: body,
      scripts
    }
  }))
}

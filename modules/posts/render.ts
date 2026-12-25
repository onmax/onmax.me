// Renders content/posts/*.md to HTML with Comark at build time, so the Worker ships HTML strings and no parser or Shiki.
import { createHash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { renderHtmlFromDocument } from '@comark/html'
import { defineComarkPlugin, parseMarkdown } from 'comark'
import type { ComarkPlugin, Node } from 'comark'
import comarkUi from 'comark-ui/html'
import { createLazyHighlighter } from 'comark-ui/shiki'
import { demoPicture, smaller, widths } from './images.ts'
import type { Images } from './images.ts'

export const isPage = (file: string) => !file.startsWith('.') && file.endsWith('.md')

export interface Post {
  path: string
  title: string
  description?: string
  publishedAt?: string
  // Shown under the title in the post's OG image; posts without one get the default OG design
  cover?: string
  // Changes when the OG template, avatar or cover does
  ogVersion: string
  html: string
  // Runtimes the page runs inline, before it paints
  scripts: string[]
  // The motion layer's code as rendered; modules/posts/index.ts writes it to a file and serves its URL in its place
  runtimes: string[]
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

// A lazy photo in a slide that is off to the side never counts as near the viewport, because the carousel clips it, so a
// swipe would find it blank. This loads a carousel's photos once it is a screen away, and asks again for any that failed
// when the connection comes back, because a browser never retries an image.
const carouselPhotos = `(()=>{if(window.__carouselPhotos)return;window.__carouselPhotos=1
const io=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(!isIntersecting)return;io.unobserve(target)
target.querySelectorAll('img[loading=lazy]').forEach(img=>img.loading='eager')}),{rootMargin:'100% 0px'})
const watch=node=>{if(!(node instanceof Element))return;if(node.matches('.cc'))io.observe(node);node.querySelectorAll('.cc').forEach(cc=>io.observe(cc))}
watch(document.documentElement)
new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(watch))).observe(document.documentElement,{childList:true,subtree:true})
const failed=new Set()
document.addEventListener('error',({target})=>{if(target instanceof HTMLImageElement)failed.add(target)},true)
addEventListener('online',()=>{failed.forEach(img=>img.src=img.src);failed.clear()})})()`
const { 'motion-runtime': motion, media, ...blocks } = ui().components
const components = {
  ...blocks,
  'carousel-photos': () => `<script>${carouselPhotos}</script>`,
  // A player's metadata request is answered with the whole file by Cloudflare's cache, so an unplayed video downloads in full.
  'media': (...args: Parameters<NonNullable<typeof media>>) => String(media!(...args)).replace(' preload="metadata"', ' preload="none"'),
  // The motion layer (press feedback, disclosure, tooltips) acts on the whole page and nothing waits for it, so it
  // becomes a file shared by every page. The blocks' runtimes set the attributes their styles need for the first paint,
  // so those stay inline.
  'motion-runtime': (...args: Parameters<NonNullable<typeof motion>>) => String(motion!(...args)).replace('<script>', '<script data-file>'),
  // The post page mounts app/components/markshape/Demo.vue here. The picture is what shows until then, and without JavaScript.
  'markshape-demo': () => `<div class="live-demo" data-live="markshape-demo"><img class="live-fallback"
    src="${demoPicture}" width="440" height="495" loading="lazy"
    alt="A trail card for Marmot Ridge Loop at sunset over a mountain lake. A Markdown list becomes three columns with icons: a 9 km alpine loop, a 640 m rocky climb and bold summit marmots. The quote “Hide your trail mix.” appears in handwriting beside a marmot holding a bag of snacks."></div>`
}

// Photos load as the reader scrolls near them. Carousel slides keep their ratio from the carousel's CSS, so nothing shifts.
const lazyImages = defineComarkPlugin(() => ({
  name: 'lazy-images',
  post({ tree }) {
    let carousel = false
    const walk = (nodes: Node[]) => {
      for (const node of nodes) {
        if (typeof node === 'string') continue
        if (node[0] === 'img') Object.assign(node[1], { loading: 'lazy', decoding: 'async' })
        if (node[0] === 'carousel') carousel = true
        walk(node.slice(2) as Node[])
      }
    }
    walk(tree.nodes)
    if (carousel) tree.nodes.push(['carousel-photos', {}])
  }
}))

// Pictures get a smaller copy, and zoom keeps opening the original (see ./images.ts). A Comark plugin finds each picture
// and makes its copy. The pictures are in the HTML by the time they get their attributes, since the ::screenshot
// component draws its own <img>.
// A picture shown in two places keeps the larger copy, so neither draws it soft.
type Variants = Map<string, { width: number, attrs: string }>
const smallerImages = (images: Images, variants: Variants): ComarkPlugin => ({
  name: 'smaller-images',
  async post({ tree }) {
    const walk = async (nodes: Node[], width: number) => {
      for (const node of nodes) {
        if (typeof node === 'string') continue
        const demo = node[0] === 'markshape-demo'
        const src = demo ? demoPicture : node[0] === 'img' || node[0] === 'screenshot' ? node[1].src as string : undefined
        const size = demo ? widths.demo : width
        const small = src && await smaller(src, images, size)
        if (small && size > (variants.get(src)?.width ?? 0)) {
          variants.set(src, { width: size, attrs: `src="${small}"${demo ? '' : ` data-zoom-src="${src}"`}` })
        }
        await walk(node.slice(2) as Node[], node[0] === 'compare' ? widths.compare : width)
      }
    }
    await walk(tree.nodes, widths.column)
  }
})
const plugins = (images?: Images, variants?: Variants) => [
  ...ui().plugins,
  lazyImages(),
  ...(images ? [smallerImages(images, variants!)] : [])
]
const withVariants = (html: string, variants: Variants) =>
  html.replace(/<img\b[^>]*>/g, tag => tag.replace(/ src="([^"]+)"/, (match, src: string) => variants.has(src) ? ` ${variants.get(src)!.attrs}` : match))

// Comark's runtimes (zoom, carousel, annotate's copy button) come inline as <script> tags, which v-html never runs.
// They're pulled out here and the page adds them to its head; each one starts once per page and ignores a second run.
const splitScripts = (html: string) => {
  const scripts: string[] = []
  const runtimes: string[] = []
  const body = html.replace(/<script( data-file)?>([\s\S]*?)<\/script>/g, (_, file: string | undefined, code: string) => {
    (file ? runtimes : scripts).push(code)
    return ''
  })
  return { body, scripts, runtimes }
}

const date = (value: unknown) =>
  value instanceof Date ? value.toISOString().slice(0, 10) : typeof value === 'string' ? value : undefined

// `file` names the source in errors, such as content/posts/nimiq-icons.md
async function render(source: string, file: string, images?: Images) {
  const variants: Variants = new Map()
  const document = await parseMarkdown(source, { plugins: plugins(images, variants) })
  const frontmatter = document.frontmatter as Record<string, unknown>
  const { title } = frontmatter
  if (typeof title !== 'string') throw new Error(`${file} needs a title in its frontmatter.`)
  const issues = (document.meta as { issues?: string[] }).issues ?? []
  if (issues.length) throw new Error(`${file}:\n${issues.join('\n')}`)
  const html = withVariants(await renderHtmlFromDocument(document, { components }), variants)
  return { title, frontmatter, ...splitScripts(html) }
}

export async function renderPost(source: string, slug: string, images?: Images): Promise<Post> {
  const { title, frontmatter: { description, publishedAt, cover }, body, scripts, runtimes } = await render(source, `content/posts/${slug}.md`, images)
  return {
    // Nuxt Content lowercased paths, so old links such as /posts/the-evolution-of-nimiq-ui keep working
    path: `/posts/${slug.toLowerCase()}`,
    title,
    description: typeof description === 'string' ? description : undefined,
    publishedAt: date(publishedAt),
    cover: typeof cover === 'string' ? cover : undefined,
    ogVersion: '',
    html: body,
    scripts,
    runtimes
  }
}

// `out` is where the smaller copies of the posts' pictures go
export async function renderPosts(dir: string, out: string): Promise<Post[]> {
  const root = join(dir, '../..')
  const files = (await readdir(dir)).filter(isPage)
  if (!files.length) return []

  // Both card layouts show the avatar. Replacing it or a cover at the same path needs a new cached image URL.
  const [template, avatar] = await Promise.all([
    readFile(join(root, 'app/components/OgImage/Post.takumi.vue')),
    readFile(join(root, 'public/me.webp'))
  ])
  const base = createHash('sha256').update(template).update(avatar)
  const posts = await Promise.all(files.map(async (file) => {
    const post = await renderPost(await readFile(join(dir, file), 'utf8'), file.slice(0, -3), { source: join(root, 'public'), out })
    const hash = base.copy()
    if (post.cover) hash.update(await readFile(join(root, 'public', post.cover)))
    return { ...post, ogVersion: hash.digest('hex').slice(0, 12) }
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
  runtimes: string[]
}

export async function renderGuides(dir: string): Promise<Guide[]> {
  const files = (await readdir(dir)).filter(isPage)
  return Promise.all(files.map(async (file) => {
    const source = await readFile(join(dir, file), 'utf8')
    const { title, frontmatter, body, scripts, runtimes } = await render(source, `content/guides/${file}`)
    const { description, lang } = frontmatter as Partial<Guide>
    if (!description || !lang) throw new Error(`content/guides/${file} needs a description and lang in its frontmatter.`)
    return {
      path: `/${file.slice(0, -3)}`,
      lang,
      title,
      description,
      markdown: `# ${title}\n\n${source.replace(/^---\n[\s\S]*?\n---\n/, '').trim()}\n`,
      html: body,
      scripts,
      runtimes
    }
  }))
}

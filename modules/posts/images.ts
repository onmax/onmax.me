// A post's pictures are drawn at 300 to 620 px, a third of what the files hold. Each one gets a smaller copy, wide enough
// for the densest screen that draws it, and zoom still opens the original (comark-zoom's data-zoom-src).
import { mkdir, stat } from 'node:fs/promises'
import { dirname, extname, join } from 'node:path'
import sharp from 'sharp'

export interface Images {
  // Where /images/... lives, such as public
  source: string
  // Where the smaller copies are written. They're served under /w<width>.
  out: string
}

// What each place draws a picture at, in px: 624 in the article column (so 1248 for a 2x screen), 508 for a ::compare
// that stacks its screenshots on a tablet and 318 on a phone (3x of that is about 1000), and 440 for the Markshape demo.
export const widths = { column: 1248, compare: 1000, demo: 1000 }
export const demoPicture = '/images/posts/markshape-trail-card.webp'

const raster = new Set(['.webp', '.png', '.jpg', '.jpeg'])

// The URL of the copy at `width`, or nothing when the picture gains nothing from one
export async function smaller(src: string, { source, out }: Images, width: number) {
  if (!src.startsWith('/') || !raster.has(extname(src).toLowerCase())) return
  const from = join(source, src)
  const file = await stat(from).catch(() => undefined)
  if (!file) return
  if (((await sharp(from).metadata()).width ?? 0) < width * 1.25) return
  const path = `/w${width}${src.replace(/\.\w+$/, '.webp')}`
  const to = join(out, path)
  const made = await stat(to).catch(() => undefined)
  if (!made || made.mtimeMs < file.mtimeMs) {
    await mkdir(dirname(to), { recursive: true })
    await sharp(from).resize({ width }).webp({ quality: 85, smartSubsample: true, effort: 6 }).toFile(to)
  }
  if ((await stat(to)).size < file.size) return path
}

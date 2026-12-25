import { fileURLToPath } from 'node:url'
import { addVitePlugin, defineNuxtModule } from '@nuxt/kit'
import { greeting } from '../shared/greeting.ts'

const caveat = 'tegaki/fonts/caveat'
const subset = '\0greeting-font'

// tegaki/fonts/caveat carries the strokes of every Caveat glyph (275 KB), but the header only writes the greeting.
// The app imports it as usual and gets a bundle with just the glyphs of the greeting, cut when the app builds,
// so a new greeting or a tegaki update stays in step.
export async function greetingFont(text: string) {
  const { glyphData, glyphDataById, features, fontUrl, fullFontUrl, fullFamily, fontFaceCSS, ...bundle } = (await import(caveat)).default
  const chars = [...new Set(text)].filter(char => char.trim())
  const missing = chars.filter(char => !glyphData[char])
  if (missing.length) throw new Error(`${caveat} has no strokes for ${missing.join(' ')}`)
  const font = JSON.stringify({ ...bundle, glyphData: Object.fromEntries(chars.map(char => [char, glyphData[char]])) })
  return `import fontUrl from ${JSON.stringify(`${fileURLToPath(fontUrl)}?url`)}
const font = ${font}
export default { ...font, fontUrl, fontFaceCSS: \`@font-face { font-family: '\${font.family}'; src: url(\${fontUrl}); }\` }
`
}

export default defineNuxtModule({
  meta: { name: 'greeting-font' },
  setup() {
    addVitePlugin({
      name: 'greeting-font',
      enforce: 'pre',
      resolveId: id => id === caveat ? subset : null,
      load: id => id === subset ? greetingFont(greeting) : null
    })
  }
})

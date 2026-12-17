import { defineEventHandler, getQuery } from 'nuxt/server'
import { activity, bars, dates, number } from '#shared/oss'
import { getActivity } from '../oss'

export default defineEventHandler(async (event) => {
  const { projects, end } = await getActivity()
  const { downloads, stars, total } = activity(projects)
  const { current, ticks } = dates(end)
  const { theme, size } = getQuery(event)
  const dark = theme === 'dark'
  const mobile = size === 'small'
  const width = mobile ? 360 : 750
  const height = mobile ? 188 : 130
  const text = dark ? '#f0f6fc' : '#1f2328'
  const muted = dark ? '#9198a1' : '#59636e'
  const blue = dark ? '#58a6ff' : '#0969da'
  const green = dark ? '#3fb950' : '#1a7f37'

  function row(y: number, label: string, color: string, path: string, weeks: number[], context: string, value: number) {
    return `<g transform="translate(0 ${y})">
      <path d="${path}" transform="translate(1 8) scale(.7)" fill="none" stroke="${color}" stroke-width="1.7" stroke-linejoin="round"/>
      <text x="24" y="22">${label}</text>
      <g transform="${mobile ? 'translate(0 26) scale(1.5 1)' : 'translate(207 0) scale(1.25 1)'}">
        ${bars(weeks).map(({ x, height, opacity }, i) => `<rect x="${x}" y="${33 - height}" width="15" height="${height}" rx="2" fill="${i < 4 ? muted : color}" opacity="${opacity}"/>`).join('')}
      </g>
      <text x="${width - (mobile ? 78 : 101)}" y="22" text-anchor="end" fill="${muted}">${context}</text>
      <text x="${width - 1}" y="22" text-anchor="end" font-weight="600" font-size="17">${number(value)}</text>
    </g>`
  }

  return new Response(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="system-ui, sans-serif" font-size="14" fill="${text}">
    <title>Open source, ${current}</title>
    <text y="16" font-weight="600">Open source</text>
    <text x="105" y="16" fill="${muted}">· ${current}</text>
    <text x="${width - 1}" y="16" text-anchor="end" fill="${blue}">By project →</text>
    ${row(30, 'npm downloads', blue, 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4', downloads.weeks, `${number(downloads.prior)} →`, downloads.current)}
    ${row(mobile ? 98 : 70, 'Stars in total', green, 'm12 2.5 2.93 6.05 6.65.88-4.83 4.65 1.17 6.62L12 17.54 6.08 20.7l1.17-6.62-4.83-4.65 6.65-.88Z', stars.weeks, `+${number(stars.current)} in 28d`, total)}
    <g fill="${muted}" font-size="12">
      ${ticks.map((tick, i) => `<text x="${mobile ? i * 106 : 207 + i * 87}" y="${height - 6}">${tick}</text>`).join('')}
      ${mobile ? '' : '<text x="749" y="124" text-anchor="end">Previous 28 days → Last 28 days</text>'}
    </g>
  </svg>`, { headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=3600' } })
})

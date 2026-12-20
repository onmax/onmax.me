<script setup lang="ts">
import type { Mode, Project } from '#shared/oss'
import { activity, number, signed } from '#shared/oss'

const props = defineProps<{ projects: Project[], weeks: string[], mode: Mode }>()
const emit = defineEmits<{ select: [project: Project] }>()
const columns = [
  { key: 'npm', label: 'npm', title: 'Downloads in the last 28 days' },
  { key: 'growth', label: 'Change', title: 'Change in downloads' },
  { key: 'stars', label: 'Stars', title: 'New stars in the last 28 days' },
  { key: 'delta', label: 'Change', title: 'Change in new stars' },
  { key: 'total', label: 'Total ★', title: 'Total stars' }
] as const
type Sort = typeof columns[number]['key']
const sort = ref<Sort>('npm')
const descending = ref(true)
const search = ref('')
const showStars = computed(() => sort.value !== 'npm' && sort.value !== 'growth')

function order(key: Sort) {
  descending.value = key !== sort.value || !descending.value
  sort.value = key
}

const favicons = new Set([
  'comark-ui', 'drop', 'everyplace', 'fleethosts', 'fleetjobs', 'fleetrc', 'glosslint', 'is-mcp-ok',
  'loadsheet', 'nimiq-mcp', 'nimiq-ui', 'nuxt-convex', 'nuxt-formisch', 'nuxt-safe-runtime-config',
  'nuxt-time-zone', 'skillrc', 'tailwindcss-nimiq', 'tiny', 'unagent', 'vitehub-fyi', 'whatfrees', 'whoasks'
])

const brands: Record<string, string> = {
  astro: 'i-simple-icons-astro',
  eslint: 'i-simple-icons-eslint',
  nuxt: 'i-simple-icons-nuxt',
  nuxthub: 'i-simple-icons-nuxt',
  raycast: 'i-simple-icons-raycast',
  tailwindcss: 'i-simple-icons-tailwindcss',
  unocss: 'i-simple-icons-unocss',
  vite: 'i-simple-icons-vite',
  vue: 'i-simple-icons-vuedotjs'
}

function projectIcon(slug: string) {
  if (slug === 'vite-doctor' || slug === 'nuxt-skill-hub') return { src: `/logos/${slug}.png` }
  if (['db-compat', 'readerly', 'vitehub'].includes(slug)) return { src: `/logos/${slug}.svg`, invert: true }
  if (favicons.has(slug)) return { src: `/logos/${slug}.svg` }
  if (slug.includes('nimiq') || slug.startsWith('albatross-')) return { src: '/logos/nimiq.svg' }
  return { name: brands[slug.split('-')[0]!] ?? 'i-lucide-package' }
}

const projects = computed(() => props.projects.flatMap((project) => {
  const { downloads, count, stars, total } = activity([project], props.mode)
  if (!count && !total) return []
  const slug = project.key.split('/')[1]!
  const name = projectName(slug)
  return [{
    project, name, icon: projectIcon(slug), count,
    search: [name, project.key, ...Object.keys(project.packages)].map(value => value.toLowerCase()),
    downloadWeeks: downloads.weeks, starWeeks: stars.weeks,
    npm: downloads.current, growth: downloads.change, stars: stars.current, delta: stars.change, total
  }]
}))

const rows = computed(() => {
  const query = search.value.trim().toLowerCase()
  return projects.value
    .filter(row => row.search.some(value => value.includes(query)))
    .sort((a, b) => (a[sort.value] - b[sort.value]) * (descending.value ? -1 : 1)
      || b.npm - a.npm || b.stars - a.stars || a.name.localeCompare(b.name))
})
</script>

<template>
  <section class="mt-12">
    <div class="mb-3 flex items-center justify-between text-muted">
      <h2>By project</h2>
      <label class="flex items-center gap-1.5 border-b border-default py-1 focus-within:border-inverted">
        <UIcon name="i-lucide-search" />
        <input
          v-model="search"
          class="w-30 text-highlighted outline-none"
          placeholder="Find a project"
          aria-label="Find a project"
          type="search"
        >
      </label>
    </div>
    <div class="grid grid-cols-[minmax(0,1fr)_repeat(3,auto)] items-center gap-x-2 text-right text-xs sm:grid-cols-[minmax(0,1fr)_86px_repeat(5,auto)] sm:gap-x-3 sm:text-sm">
      <span class="py-2 text-left text-xs text-muted">Project</span>
      <span class="hidden text-xs text-muted sm:block">{{ showStars ? 'Stars' : 'npm' }} / wk</span>
      <button
        v-for="col in columns"
        :key="col.key"
        :title="col.title"
        :aria-label="`Sort by ${col.title.toLowerCase()}`"
        :aria-pressed="sort === col.key"
        class="cursor-pointer py-2 text-right text-xs text-muted hover:text-highlighted aria-pressed:font-medium aria-pressed:text-highlighted"
        :class="{ 'hidden sm:block': col.key === 'delta' || col.key === 'total' }"
        @click="order(col.key)"
      >
        {{ col.label }}<span v-if="sort === col.key">{{ descending ? ' ↓' : ' ↑' }}</span>
      </button>
      <button
        v-for="row in rows"
        :key="row.project.key"
        class="row col-span-full grid cursor-pointer grid-cols-subgrid items-center py-2.5 text-right text-highlighted"
        @click="emit('select', row.project)"
      >
        <span class="flex min-w-0 items-center gap-2 text-left font-medium sm:gap-3">
          <span class="flex size-6 shrink-0 items-center justify-center rounded-md border border-default bg-elevated">
            <img
              v-if="'src' in row.icon"
              :src="row.icon.src"
              loading="lazy"
              alt=""
              class="size-4 object-contain scheme-light dark:scheme-dark"
              :class="{ 'dark:invert': row.icon.invert }"
            >
            <UIcon
              v-else
              :name="row.icon.name"
              class="size-4"
              :class="{ 'text-sky-500': row.icon.name === 'i-simple-icons-tailwindcss' }"
            />
          </span>
          <span class="wrap-anywhere">{{ row.name }}</span>
        </span>
        <OssBars
          aria-hidden="true"
          :values="showStars ? row.starWeeks : row.downloadWeeks"
          :weeks="weeks"
          :label="showStars ? 'stars' : 'downloads'"
          class="hidden h-5 sm:block"
          :class="showStars ? 'text-emerald-700 dark:text-emerald-400' : 'text-[#366ea6] dark:text-[#80b3e4]'"
        />
        <span>{{ row.count ? number(row.npm) : '–' }}</span>
        <span class="text-xs text-muted">{{ row.count ? signed(row.growth) : '–' }}</span>
        <span>{{ number(row.stars) }}</span>
        <span class="hidden text-xs text-muted sm:block">{{ signed(row.delta) }}</span>
        <span class="hidden sm:block">{{ number(row.total) }}</span>
      </button>
    </div>
    <p
      v-if="!rows.length"
      class="py-6 text-muted"
      role="status"
    >
      No matching projects.
    </p>
  </section>
</template>

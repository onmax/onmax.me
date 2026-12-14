<script setup lang="ts">
import type { Mode, Project } from '#shared/oss'
import { activity, compare, dates, number, signed, sum } from '#shared/oss'

useSeoMeta({
  title: 'Open source — Maxi García',
  description: 'Weekly npm downloads and new GitHub stars for my open source projects.'
})
useHead({ link: [{ rel: 'canonical', href: 'https://onmax.me/oss' }] })

const { data } = await useFetch('/api/oss')
if (!data.value) throw createError({ statusCode: 503, statusMessage: 'Open source activity unavailable' })

const { end, totals, projects } = data.value
const period = dates(end)
const owners: Record<string, string> = {
  '': 'All accounts', 'onmax': 'onmax', 'vite-hub': 'ViteHub', 'words-with-agents': 'Words with Agents', 'handfast-studio': 'Handfast Studio'
}
const modes = { main: 'Main packages', existing: 'Existing only', all: 'All packages' } as const
const owner = ref('')
const mode = ref<Mode>('main')
const project = ref<Project>()
const heading = useTemplateRef('heading')
let lastRow: HTMLElement | null = null

function select(item?: Project) {
  project.value = item
  if (item) {
    if (document.activeElement instanceof HTMLElement) lastRow = document.activeElement
    heading.value?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
  } else {
    nextTick(() => lastRow?.focus())
  }
}

const repos = computed(() => projects.filter(p => !owner.value || p.key.startsWith(`${owner.value}/`)))
const repoCount = computed(() => owner.value ? totals[owner.value] : sum(Object.values(totals)))
const metrics = computed(() => activity(project.value ? [project.value] : repos.value, mode.value))
const chart = computed(() => [
  { label: 'npm downloads', icon: 'i-lucide-download', color: 'text-[#366ea6] dark:text-[#80b3e4]', data: metrics.value.downloads },
  { label: 'New GitHub stars', icon: 'i-lucide-star', color: 'text-emerald-700 dark:text-emerald-400', data: metrics.value.stars }
].slice(metrics.value.count ? 0 : 1))

const growth = computed(() => {
  const main = repos.value.flatMap(p => p.main ? [{ name: p.main, ...compare(p.packages[p.main]!) }] : [])
  const existing = main.filter(p => p.prior)
  const added = main.filter(p => !p.prior && p.current)
  return {
    existing,
    grew: existing.filter(p => p.change > 0).length,
    downloads: activity(repos.value, 'existing').downloads,
    added: added.length,
    extra: sum(added.map(p => p.current))
  }
})

const packages = computed(() => Object.entries(project.value?.packages ?? {})
  .map(([name, weeks]) => ({ name, ...compare(weeks) }))
  .sort((a, b) => Number(b.name === project.value?.main) - Number(a.name === project.value?.main) || b.current - a.current))

function percent({ prior, change }: ReturnType<typeof compare>) {
  return prior ? ` (${signed(Math.round(change / prior * 100))}%)` : ''
}
</script>

<template>
  <div class="enter py-12 text-sm tabular-nums sm:py-20">
    <button
      v-if="project"
      class="mb-5 cursor-pointer text-muted hover:text-highlighted"
      @click="select()"
    >
      ← All projects
    </button>
    <div class="flex items-center justify-between gap-3">
      <h1
        ref="heading"
        tabindex="-1"
        class="font-medium wrap-anywhere text-highlighted outline-none"
      >
        {{ project ? projectName(project.key.split('/')[1]!) : 'Open source' }}
      </h1>
      <label
        v-if="!project"
        class="relative flex items-center gap-1.5 text-muted focus-within:outline-2 focus-within:outline-offset-4"
      >
        {{ owners[owner] }} <UIcon name="i-lucide-chevron-down" />
        <select
          v-model="owner"
          class="absolute inset-0 w-full cursor-pointer opacity-0"
          aria-label="Account"
        >
          <option
            v-for="(label, value) in owners"
            :key="value"
            :value="value"
          >
            {{ label }}
          </option>
        </select>
      </label>
    </div>

    <p
      v-if="owner === 'handfast-studio' && !repoCount"
      class="mt-4 leading-7 text-muted"
    >
      <a
        href="https://handfaststudio.com/"
        class="link"
      >Handfast Studio</a> has no public repositories of its own yet.
    </p>
    <template v-else>
      <p class="mt-4 text-[15px] leading-7 text-muted">
        {{ period.current }} <span class="inline-block">compared with {{ period.previous }}</span>
      </p>
      <div
        role="group"
        aria-label="Downloads to count"
        class="mt-7 mb-4 flex justify-between gap-2 border-b border-default text-[13px] sm:justify-start sm:gap-6 sm:text-sm"
      >
        <button
          v-for="(label, key) in modes"
          :key="key"
          :aria-pressed="mode === key"
          class="-mb-px cursor-pointer border-b border-transparent py-2 text-muted hover:text-highlighted aria-pressed:border-current aria-pressed:font-medium aria-pressed:text-highlighted"
          @click="mode = key"
        >
          {{ label }}
        </button>
      </div>
      <div
        v-for="line in chart"
        :key="line.label"
        class="grid grid-cols-[auto_1fr] items-center gap-y-2 py-2 text-[13px] text-highlighted sm:grid-cols-[145px_1fr_176px] sm:gap-4 sm:text-sm"
      >
        <span class="flex items-center gap-2">
          <UIcon
            :name="line.icon"
            :class="line.color"
            class="hidden size-4 sm:block"
          />
          {{ line.label }}
        </span>
        <OssBars
          :values="line.data.weeks"
          :weeks="period.weeks"
          :label="line.label"
          class="order-last col-span-full h-9 sm:order-none sm:col-span-1"
          :class="line.color"
        />
        <span class="text-right text-muted">
          {{ number(line.data.prior) }} <span class="mx-1">→</span>
          <strong class="inline-block font-medium text-highlighted sm:min-w-17 sm:text-base">{{ number(line.data.current) }}</strong>
        </span>
      </div>
      <div class="grid text-xs text-muted sm:grid-cols-[1fr_176px] sm:gap-4 sm:pl-[161px]">
        <span class="flex justify-between">
          <span
            v-for="date in period.ticks"
            :key="date"
          >{{ date }}</span>
        </span>
        <span class="hidden text-right sm:block">Prior 28 days → Last 28 days</span>
      </div>
      <p class="mt-5 text-[13px] leading-6 text-muted">
        <template v-if="metrics.count">
          {{ metrics.count }} npm {{ metrics.count === 1 ? 'package' : 'packages' }}{{ percent(metrics.downloads) }} ·
        </template>
        {{ project ? '1 repository' : `${repoCount} public repositories` }} <span class="block sm:inline"><span class="hidden sm:inline">· </span>{{ number(metrics.total) }} stars to date</span>
      </p>
      <div class="mt-5 text-[15px] leading-7 text-muted">
        <p v-if="project">
          <a
            :href="`https://github.com/${project.key}`"
            class="link wrap-anywhere"
          >{{ project.key }}</a>
          <template v-if="project.main">
            · Main package
            <a
              :href="`https://www.npmjs.com/package/${project.main}`"
              class="link wrap-anywhere"
            >{{ project.main }}</a>
          </template>
          <template v-else>
            · No linked npm package
          </template>
        </p>
        <p v-else-if="mode === 'all'">
          One install can download several packages from the same project, including plugins and dependencies.
        </p>
        <p v-else>
          <template v-if="growth.existing.length > 1">
            <strong class="font-medium text-highlighted">
              {{ growth.grew }} of {{ growth.existing.length }} existing packages grew.
            </strong>
            Together they had {{ number(growth.downloads.current) }} downloads{{ percent(growth.downloads) }}.
          </template>
          <template v-else-if="growth.existing[0]">
            Only <strong class="font-medium text-highlighted">{{ growth.existing[0].name }}</strong> had downloads in the prior period.
            It went from {{ number(growth.downloads.prior) }} to {{ number(growth.downloads.current) }}{{ percent(growth.downloads) }}.
          </template>
          <template v-else>
            No main packages had downloads in the prior 28 days.
          </template>
          <template v-if="mode === 'main' && growth.added">
            Another {{ growth.added }} {{ growth.added === 1 ? 'package' : 'packages' }} recorded {{ number(growth.extra) }} downloads, up from zero.
          </template>
        </p>
      </div>
      <details class="group mt-3 leading-6 text-muted">
        <summary class="flex w-fit cursor-pointer list-none items-center gap-1 hover:text-highlighted">
          How the numbers work <UIcon
            name="i-lucide-chevron-down"
            class="group-open:rotate-180"
          />
        </summary>
        <p class="mt-3">
          Each bar covers seven days in UTC. The last four weeks are in solid color. The two numbers compare consecutive 28-day periods ending with the latest complete day from npm.
        </p>
        <p class="mt-3">
          By default I count one main npm package per repository. Choose Existing only to keep packages with downloads in the prior period, or All packages to count every linked package I maintain on npm. Downloads include automated installs and repeat installs.
        </p>
        <p class="mt-3">
          I count public repositories I own or build with ViteHub, Words with Agents and Handfast Studio, excluding forks.
          GitHub reports when current stargazers starred each repo. Removed stars disappear from the history. Package filters leave stars unchanged.
          Projects with no stars or linked packages are left out of the list.
        </p>
      </details>

      <OssProjects
        v-show="!project"
        :projects="repos"
        :weeks="period.weeks"
        :mode="mode"
        @select="select"
      />
      <table
        v-if="project && packages.length"
        class="mt-12 w-full text-right text-xs sm:text-sm"
      >
        <thead class="text-muted">
          <tr>
            <th class="text-left font-normal">
              npm package
            </th>
            <th class="pl-2 font-normal">
              Prior 28d
            </th>
            <th class="pl-2 font-normal">
              Last 28d
            </th>
            <th class="pl-2 font-normal">
              Change
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="pkg in packages"
            :key="pkg.name"
          >
            <td class="py-2.5 text-left wrap-anywhere">
              <a
                class="link"
                :href="`https://www.npmjs.com/package/${pkg.name}`"
              >{{ pkg.name }}</a>
            </td>
            <td class="pl-2">
              {{ number(pkg.prior) }}
            </td>
            <td class="pl-2 text-highlighted">
              {{ number(pkg.current) }}
            </td>
            <td class="pl-2 text-muted">
              {{ signed(pkg.change) }}
            </td>
          </tr>
        </tbody>
      </table>
    </template>
  </div>
</template>

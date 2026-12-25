<script setup lang="ts">
import type { Guide } from '~~/modules/posts/render'

// One page for both languages: /thailand renders content/guides/thailand.md and /tailandia content/guides/tailandia.md.
// A param rather than an alias, since Vue Router drops a navigation from a route to its own alias as a duplicate.
definePageMeta({ path: '/:guide(thailand|tailandia)' })

const route = useRoute()
const { data: guide } = await useFetch<Guide>(`/api/guides${route.path}`, {
  key: `guide-${route.path}`,
  pick: ['lang', 'title', 'path', 'description', 'scripts', 'runtimes', 'html']
})

if (!guide.value) {
  throw createError({ statusCode: 404, statusMessage: 'Guide not found' })
}

const languages = [
  { lang: 'en', label: 'English', path: '/thailand' },
  { lang: 'es', label: 'Español', path: '/tailandia' }
] as const

const { lang, path, html } = guide.value

const savedPlaces = { en: 'My saved places', es: 'Mis sitios guardados' }
// Drawn like the illustrations on /work, from Natural Earth borders
const mapAlt = {
  en: 'Map of Thailand with a dashed route from Chiang Rai through Chiang Mai, Sukhothai, Ayutthaya, Bangkok and Hua Hin to Koh Samui',
  es: 'Mapa de Tailandia con una ruta discontinua de Chiang Rai a Koh Samui, pasando por Chiang Mai, Sukhothai, Ayutthaya, Bangkok y Hua Hin'
}

const title = `${guide.value.title} — Maxi García`
const description = guide.value.description

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogLocale: lang === 'es' ? 'es_ES' : 'en_US',
  ogImage: { url: 'https://onmax.me/images/thailand/og.jpg', width: 1200, height: 630, alt: mapAlt[lang] },
  // app.vue sets the site's twitter:image, which X reads before og:image
  twitterImage: 'https://onmax.me/images/thailand/og.jpg'
})

useHead({
  htmlAttrs: { lang },
  link: [
    { rel: 'canonical', href: `https://onmax.me${path}` },
    ...languages.map(language => ({ rel: 'alternate' as const, hreflang: language.lang, href: `https://onmax.me${language.path}` })),
    { rel: 'alternate', hreflang: 'x-default', href: 'https://onmax.me/thailand' },
    { rel: 'alternate', type: 'text/markdown', href: `https://onmax.me${path}.md` }
  ],
  // Comark's runtimes for the guide's galleries and folded sections
  script: [
    ...guide.value.scripts.map((innerHTML, index) => ({ key: `comark-${index}`, innerHTML, tagPosition: 'bodyClose' as const })),
    ...guide.value.runtimes.map(src => ({ key: src, src, async: true, tagPosition: 'bodyClose' as const }))
  ]
})
</script>

<template>
  <article
    v-if="guide"
    class="pt-6 sm:pt-10"
  >
    <nav
      aria-label="Language"
      class="enter inline-flex rounded-sm bg-elevated p-0.5 text-sm ring-1 ring-default"
    >
      <NuxtLink
        v-for="language in languages"
        :key="language.lang"
        :to="language.path"
        :hreflang="language.lang"
        :lang="language.lang"
        :aria-current="language.lang === lang ? 'page' : undefined"
        class="rounded-[1px] px-2.5 py-1 transition-colors"
        :class="language.lang === lang ? 'bg-default text-highlighted shadow-xs ring-1 ring-default' : 'text-muted hover:text-highlighted'"
      >
        {{ language.label }}
      </NuxtLink>
    </nav>

    <header
      class="enter mt-8"
      style="--i: 1"
    >
      <h1 class="text-2xl font-semibold tracking-tight text-highlighted text-balance">
        {{ guide.title }}
      </h1>
      <div class="mt-5 flex flex-wrap gap-2">
        <AskAi
          :path="path"
          :lang="lang"
        />
        <UButton
          :label="savedPlaces[lang]"
          icon="lucide:map-pin"
          color="neutral"
          variant="ghost"
          size="sm"
          to="https://maps.app.goo.gl/TJU6G7jGwvSirE758"
          target="_blank"
        />
      </div>
    </header>

    <img
      src="/images/thailand/map.svg"
      :alt="mapAlt[lang]"
      width="1200"
      height="750"
      fetchpriority="high"
      class="enter mt-10 w-full rounded-sm ring-1 ring-default"
      style="--i: 2"
    >

    <div
      class="article-body enter mt-10"
      style="--i: 3"
      v-html="html"
    />
  </article>
</template>

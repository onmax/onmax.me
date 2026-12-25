<script setup lang="ts">
import { TegakiRenderer } from 'tegaki/vue'
import caveat from 'tegaki/fonts/caveat'
import { greeting } from '#shared/greeting'

const navigation = [
  { label: 'AI workflows', to: '/ai-workflows' },
  { label: 'Work', to: '/work' },
  { label: 'Writing', to: '/posts' },
  { label: 'Contact', to: '/#contact', class: 'hidden sm:inline' }
]

const greetingDone = ref(false)
const greetingTime = computed(() => ({ mode: 'uncontrolled', duration: 2.2, playing: !greetingDone.value }) as const)

useHead({
  meta: [{ name: 'viewport', content: 'width=device-width, initial-scale=1' }],
  link: [
    { rel: 'icon', href: '/favicon.svg' }
  ],
  htmlAttrs: { lang: 'en' }
})

const title = 'Maxi García — Nuxt & Agent Engineer'
const description = 'Nuxt and agent engineer based in Sweden. I build product interfaces, AI agents, and the automations that tie them together.'

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogImage: 'https://onmax.me/maxi-og-image.png',
  twitterImage: 'https://onmax.me/maxi-og-image.png',
  twitterCard: 'summary_large_image'
})
</script>

<template>
  <UApp>
    <a
      href="#main-content"
      class="fixed left-4 top-4 z-[60] -translate-y-24 rounded-md bg-inverted px-4 py-2 text-sm text-inverted transition-transform focus:translate-y-0"
    >Skip to content</a>

    <div class="flex min-h-svh flex-col">
      <header class="mx-auto flex h-20 w-full max-w-2xl items-center justify-between px-6 text-xs min-[380px]:text-sm">
        <NuxtLink
          to="/"
          class="shrink-0 font-medium text-highlighted"
        >
          <TegakiRenderer
            :font="caveat"
            :text="greeting"
            :time="greetingTime"
            reduced-motion="user"
            :aria-label="greeting"
            class="inline-block align-middle text-[1.15em]"
            @complete="greetingDone = true"
          />
        </NuxtLink>
        <nav
          aria-label="Main navigation"
          class="flex items-center gap-2 whitespace-nowrap min-[380px]:gap-4 sm:gap-5"
        >
          <NuxtLink
            v-for="item in navigation"
            :key="item.to"
            :to="item.to"
            :class="item.class"
            class="text-muted transition-colors hover:text-highlighted"
            :active-class="item.to.includes('#') ? '' : 'text-highlighted'"
          >
            {{ item.label }}
          </NuxtLink>
          <UColorModeButton
            size="xs"
            class="-mr-1.5 text-muted"
          />
        </nav>
      </header>

      <main
        id="main-content"
        class="mx-auto w-full max-w-2xl flex-1 px-6"
      >
        <NuxtPage />
      </main>

      <div class="mx-auto w-full max-w-2xl px-6">
        <SiteFooter />
      </div>
    </div>
  </UApp>
</template>

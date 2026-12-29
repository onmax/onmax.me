<script setup lang="ts">
const title = 'Writing — Maxi García'
const description = 'Notes on Nuxt, frontend architecture, open source, and developer tooling.'

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogImage: 'https://onmax.me/maxi-og-image.png',
  twitterTitle: title,
  twitterDescription: description,
  twitterImage: 'https://onmax.me/maxi-og-image.png'
})

useHead({
  link: [{ rel: 'canonical', href: 'https://onmax.me/posts' }]
})
</script>

<template>
  <div class="pt-12 sm:pt-20">
    <header class="enter">
      <h1 class="text-sm font-medium text-highlighted">
        Writing
      </h1>
      <p class="mt-4 text-[15px] leading-7 text-muted">
        Nuxt, interface systems, open source, and the occasional argument with my own assumptions.
      </p>
    </header>

    <PostList
      class="enter mt-8"
      style="--i: 1"
    />
  </div>
</template>

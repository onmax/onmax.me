<script setup lang="ts">
import type { Post } from '~~/modules/posts/render'

const route = useRoute()
const { data: post } = await useFetch<Post>(`/api${route.path}`, { key: `post-${route.path}` })

if (!post.value) {
  throw createError({ statusCode: 404, statusMessage: 'Post not found' })
}

const title = `${post.value.title} — Maxi García`
const description = post.value.description
const canonical = `https://onmax.me${post.value.path}`

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  twitterTitle: title,
  twitterDescription: description
})

// Rendered at build time from app/components/OgImage/Post.takumi.vue
defineOgImage('Post', {
  title: post.value.title,
  description,
  publishedAt: post.value.publishedAt,
  cover: post.value.cover
}, { alt: post.value.title, cacheKey: `${post.value.path}@${post.value.ogVersion}` })

useHead({
  link: [{ rel: 'canonical', href: canonical }],
  // Comark's runtimes for what the post uses, such as annotate's copy button and zoom, then the motion layer's file
  script: [
    ...post.value.scripts.map((innerHTML, index) => ({ key: `comark-${index}`, innerHTML, tagPosition: 'bodyClose' as const })),
    ...post.value.runtimes.map(src => ({ key: src, src, async: true, tagPosition: 'bodyClose' as const }))
  ]
})

// A post component such as ::markshape-demo leaves a <div data-live="name"> around a picture. Its live version mounts
// inside when the reader scrolls near it, in its own chunk, so only who gets there loads it. If the chunk or its styles
// fail to load, the picture stays.
const live: Record<string, Component> = {
  'markshape-demo': defineAsyncComponent(() => importWithStyles(() => import('~/components/markshape/Demo.vue')))
}
const body = useTemplateRef('body')
const mounts = shallowRef<{ to: HTMLElement, is: Component }[]>([])
onMounted(() => {
  const near = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue
      const to = target as HTMLElement
      near.unobserve(to)
      mounts.value = [...mounts.value, { to, is: live[to.dataset.live!]! }]
    }
  }, { rootMargin: '200px 0px' })
  body.value!.querySelectorAll('[data-live]').forEach(to => near.observe(to))
  onBeforeUnmount(() => near.disconnect())
})
</script>

<template>
  <article
    v-if="post"
    class="pt-12 sm:pt-20"
  >
    <header class="enter">
      <h1 class="text-2xl font-semibold tracking-tight text-highlighted text-balance">
        {{ post.title }}
      </h1>
      <p class="mt-2 text-sm text-dimmed">
        <time
          v-if="post.publishedAt"
          class="tabular-nums"
        >{{ formatDate(post.publishedAt, 'long') }}</time>
      </p>
    </header>

    <div
      ref="body"
      class="article-body enter mt-10"
      style="--i: 1"
      v-html="post.html"
    />
    <Teleport
      v-for="mount in mounts"
      :key="mount.to.dataset.live"
      :to="mount.to"
    >
      <component :is="mount.is" />
    </Teleport>

    <NuxtLink
      to="/posts"
      class="link mt-12 inline-block text-sm"
    >
      All writing
    </NuxtLink>
  </article>
</template>

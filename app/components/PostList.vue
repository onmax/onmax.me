<script setup lang="ts">
const { recent = false } = defineProps<{ recent?: boolean }>()

const { data: posts, status, refresh } = await useFetch('/api/posts', {
  key: recent ? 'recent-posts' : 'posts',
  transform: posts => recent ? posts.slice(0, 3) : posts
})

const list = useTemplateRef('list')

async function retry(event: MouseEvent) {
  if (status.value !== 'error') return
  const keyboard = event.detail === 0
  await refresh()
  await nextTick()
  if (keyboard && document.activeElement === document.body) {
    list.value?.querySelector<HTMLElement>('a, [role="status"]')?.focus()
  }
}
</script>

<template>
  <div
    ref="list"
    class="text-sm"
  >
    <ul v-if="posts?.length">
      <li
        v-for="post in posts"
        :key="post.path"
      >
        <NuxtLink
          :to="post.path"
          class="row block py-3 wrap-anywhere focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <span class="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
            <span class="font-medium text-highlighted">{{ post.title }}</span>
            <time
              v-if="post.publishedAt"
              :datetime="post.publishedAt"
              class="shrink-0 text-xs tabular-nums text-muted sm:text-sm"
            >{{ formatDate(post.publishedAt) }}</time>
          </span>
          <span
            v-if="!recent && post.description"
            class="mt-1 block text-muted"
          >{{ post.description }}</span>
        </NuxtLink>
      </li>
    </ul>
    <p
      v-else
      class="text-muted"
    >
      <span
        role="status"
        tabindex="-1"
      >
        <template v-if="status === 'success'">No posts to show yet.</template>
        <template v-else-if="status === 'error'">Couldn’t load the posts.</template>
        <template v-else>Loading posts…</template>
      </span>
      <button
        v-if="status === 'error' || status === 'pending'"
        type="button"
        class="ml-1 min-h-11 focus-visible:outline-2 focus-visible:outline-offset-2"
        :class="{ 'link cursor-pointer': status === 'error' }"
        :aria-disabled="status === 'pending'"
        @click="retry"
      >
        Try again
      </button>
    </p>
  </div>
</template>

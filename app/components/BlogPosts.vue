<template>
  <section
    id="writing"
    class="enter py-10"
    style="--i: 3"
  >
    <h2 class="mb-3 text-sm text-dimmed">
      Writing
    </h2>

    <PostList recent />

    <NuxtLink
      to="/posts"
      class="link mt-2 inline-flex min-h-11 items-center text-sm"
    >
      All writing
    </NuxtLink>
  </section>
</template>

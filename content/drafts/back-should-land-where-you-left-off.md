---
title: "Back should land where you left off"
description: "Vue Router only restores the window's scroll, and dashboards scroll a div. I built vue-router-scroll-restoration from a spec and 150 browser tests."
---

Open a list in almost any Vue or Nuxt dashboard. Scroll to row 30, click it, then press Back. You're at the top again, and row 30 is gone. And when you clicked it, the next page opened halfway down.

It's not your app. Vue Router saves and restores `window`, and nothing else. Dashboards scroll the `<div>` next to the sidebar. The [Vue Router issue](https://github.com/vuejs/vue-router/issues/1187) has been open since 2017.

So I built [vue-router-scroll-restoration](https://github.com/onmax/vue-router-scroll-restoration). I wrote a spec, had one agent turn it into Playwright tests and another make them pass. By v0.0.9, that's 150 browser tests.

![Plain Vue Router opens the next page halfway down and loses your place on Back; with the package the page opens at the top and Back returns to row 30](https://raw.githubusercontent.com/onmax/vue-router-scroll-restoration/main/.github/assets/back.gif)

## Saving the number is the easy part

Everybody's first fix is the same. Save `scrollTop` in `beforeEach`, set it back after navigation. I had one of those in Quiver's dashboard, and an uglier second one for an overview page that stays mounted behind its child routes.

It breaks in boring ways:

- Rows load after the page shows. You set `scrollTop` to 1800 on a 600 px page, the browser clamps it to 0, and the rows arrive a moment later.
- A refetching section swaps in a shorter loading state and clamps the scroll back up.
- You save on link clicks, not on Back, so Forward always opens at the top.
- You save by path, so opening a visited page from a link drops you in the middle of it.
- You keep restoring while the user scrolls, and the page fights them.

## What the package does

It saves every container you name, per history entry instead of per path. Back, Forward and reload restore. Links start at the top, or at the `#hash` target inside the container. Query-only filter changes leave scroll alone.

Then it waits. In Nuxt it waits for `page:loading:end` and the page transition, like Nuxt's own `scrollBehavior`. Once rendered, it sets the position and watches layout changes with `ResizeObserver`, `MutationObserver`, scroll and resize. Between changes it does no work. When late content grows the page or a short loading state clamps it, the package puts the position back, with `overflow-anchor` off so content above your spot doesn't push you down.

It stops when `settle` expires after 3 seconds, or the moment you scroll, click, tap or press a key. A new navigation or your app scrolling the container stops it too.

![When the table loads after the page shows, plain Vue Router lands at the top; the package waits for the rows and lands on row 60](https://raw.githubusercontent.com/onmax/vue-router-scroll-restoration/main/.github/assets/late.gif)

In Nuxt it's one module:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['vue-router-scroll-restoration/nuxt'],
  scrollRestoration: {
    containers: ['window', '[data-scroll-root]'],
  },
})
```

Put `data-scroll-root` on your scrolling `<main>` or `<div>`, or pass your own selector. In development it warns once if a selector matches multiple elements. That catches Nuxt UI's `[data-slot="body"]` matching the sidebar first.

One Nuxt note. If your app has an `app/router.options.ts` with `scrollBehavior`, yours wins and the module does nothing. Also render nested pages with `<NuxtPage>`, not `<RouterView>`, so `page:loading:end` fires.

With plain Vue Router, call `setupScrollRestoration(router, { containers })`. Panels inside a page take `data-scroll-restoration-id`. Overview pages behind child routes can set `scrollKey` in route meta so an in-page back link restores too, and `scrollToTop: false` opts a route out, as in Nuxt.

## How I built it

I started with a [spec](https://github.com/onmax/vue-router-scroll-restoration/blob/main/SPEC.md), not code.

First I checked prior art. [`vue-router-better-scroller`](https://github.com/antfu/vue-router-better-scroller) has sat at v0.0.0 since 2023, saves only on link clicks and restores once on `nextTick`. [TanStack Router](https://github.com/TanStack/router/blob/main/packages/router-core/src/scroll-restoration.ts) gets element restoration right, with `data-scroll-restoration-id` and per-entry keys, so I took the ideas and not the code.

Then 16 scenarios, each a sentence a browser test can prove. "Back restores." "User input wins." "A query-only change keeps the position." "Reload restores."

Then two agents. One read only the spec and wrote Playwright tests without seeing `src/`. The other wrote the code until they passed. That split matters. An agent that writes both writes tests that agree with its code. One with only the spec writes tests that agree with the spec.

The first release passed all 16, and real dashboards broke it anyway. Late content above the fold shifted scroll without changing height. A loading state that showed up after the position had held for 200 ms cut the restore short, so that rule went. Then I swapped per-frame polling for observers that only wake up when the layout changes. Returning to a Nuxt transition page from a page without one left Nuxt's promise hanging, which became scenario 17.

Every fix went into the spec and tests first. Today `test/e2e/scenarios.spec.ts` covers 17 scenarios on Nuxt and plain Vue Router playgrounds, in Chromium and WebKit. That's 150 passing tests, with 2 SSR tests skipped on Vue.

## What Vue Router 5.4 does on its own

Vue Router 5.4 shipped an experimental `ScrollRestoration` API in October. At first I only read its source and moved on. It keys positions by path, restores once, and Nuxt doesn't use it yet.

After I opened an issue, [posva suggested an experiment](https://github.com/vuejs/router/issues/2871#issuecomment-6628522530). Run my scenarios against `vue-router/experimental` alone, with none of my code, and see what its public API takes.

I added a third playground and ran the suite in Chromium and WebKit, dropping SSR and three internal checks, for 34 tests per browser. Full results are in [EXPERIMENTAL.md](https://github.com/onmax/vue-router-scroll-restoration/blob/main/EXPERIMENTAL.md).

Out of the box, it passes 24 of 34 in Chromium and 23 of 34 in WebKit. Back, Forward, reload, hashes, filters and multiple containers work. What fails is a link to a visited page, the late-content and settling tests, and user input while a page loads.

Passing all 34 took about 85 lines of workarounds. Around 25 cover missing inputs on `key` and `restore`, history entry and navigation type, which look like small upstream additions. The rest re-applies scroll while content loads and stops on input, basically my core again. I kept my API close so I can build on it if upstream closes those gaps.

## Try it

```sh
pnpm add vue-router-scroll-restoration
```

It's v0.0.9 on npm, 1.4 kB gzipped for Vue Router and 1.6 kB for Nuxt. It needs Vue 3.5+, Vue Router 4.2+ including 5, and Nuxt 4 for the module.

If your dashboard forgets where you were, try it and tell me where it breaks. The [repo](https://github.com/onmax/vue-router-scroll-restoration) has the spec, tests, the `vue-router/experimental` lab, and what isn't supported yet, like virtual lists and horizontal grids.

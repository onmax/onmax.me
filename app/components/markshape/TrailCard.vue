<script setup lang="ts">
import { Nodes, propsOf } from 'markshape/vue'
import { TrailCard } from './trail-card'

defineProps(propsOf(TrailCard))
</script>

<template>
  <div class="trail-box">
    <article
      class="trail"
      :data-variant="variant"
    >
      <h2>
        <a
          v-if="href"
          :href="href"
        >{{ title }}</a>
        <template v-else>
          {{ title }}
        </template>
      </h2>
      <dl>
        <div
          v-for="s in stats"
          :key="s.label"
        >
          <dt>{{ s.label }}</dt>
          <dd><Nodes :of="s.value" /></dd>
        </div>
      </dl>
      <slot />
    </article>
  </div>
</template>

<style scoped>
/* Drawn on a 720 x 760 board, so every length is a share of the card's own width */
.trail-box {
  container-type: inline-size;
}

.trail {
  --u: calc(100cqw / 720);
  --paper: #fff1cf;
  --gold: #ffbc83;
  --ink: #0e1a26;
  position: relative;
  aspect-ratio: 720 / 760;
  overflow: hidden;
  border-radius: calc(26 * var(--u));
  background: var(--ink) url(/images/posts/markshape/vista.webp) no-repeat center top / 100% auto;
  color: var(--paper);
  text-align: center;
  box-shadow: 0 6px 12px -5px #09061566, 0 38px 70px -24px #080718aa;
}

.trail[data-variant='outline'] {
  box-shadow: 0 0 0 1px #fff3, 0 6px 12px -5px #09061566, 0 38px 70px -24px #080718aa;
}

h2 {
  margin: calc(34 * var(--u)) auto calc(9 * var(--u));
  padding-inline: calc(20 * var(--u));
  overflow: hidden;
  font: 400 calc(79 * var(--u)) / 1.12 Anton, sans-serif;
  letter-spacing: 0.004em;
  text-overflow: ellipsis;
  text-transform: uppercase;
  white-space: nowrap;
}

h2 a {
  color: inherit;
  text-decoration: none;
}

h2 a::after {
  content: '';
  position: absolute;
  top: calc(368 * var(--u));
  right: calc(26 * var(--u));
  width: calc(60 * var(--u));
  height: calc(60 * var(--u));
  border-radius: 50%;
  background: var(--paper) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M6 26 26 6M6 6h20v20' fill='none' stroke='%23101e30' stroke-width='3.7' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center / 53% no-repeat;
}

.trail :deep(> p) {
  margin: 0;
  color: #fffbef;
  font: 500 calc(30 * var(--u)) / 1.35 Geist, sans-serif;
  letter-spacing: -0.01em;
}

.trail :deep(> p a) {
  color: #ffe39c;
  font-weight: 600;
  text-decoration-thickness: calc(2 * var(--u));
  text-underline-offset: calc(5 * var(--u));
}

dl {
  position: absolute;
  inset: calc(448 * var(--u)) calc(24 * var(--u)) auto;
  display: grid;
  grid-auto-columns: minmax(0, 1fr);
  grid-auto-flow: column;
  margin: 0;
}

dl > div {
  position: relative;
  display: grid;
  justify-items: center;
  gap: calc(6 * var(--u));
}

dl > div + div::after {
  content: '';
  position: absolute;
  top: calc(12 * var(--u));
  bottom: calc(2 * var(--u));
  left: 0;
  width: 1px;
  background: #ffffff30;
}

dl > div::before {
  content: '';
  width: calc(42 * var(--u));
  height: calc(42 * var(--u));
  background: var(--gold);
  mask: var(--icon, url(/images/posts/markshape/stat-1.svg)) center / contain no-repeat;
}

dl > div:nth-child(2) { --icon: url(/images/posts/markshape/stat-2.svg); }
dl > div:nth-child(3) { --icon: url(/images/posts/markshape/stat-3.svg); }

dt {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

dd {
  display: grid;
  gap: calc(6 * var(--u));
  margin: 0;
  color: #ced5db;
  font: 400 calc(26 * var(--u)) / 1.1 Geist, sans-serif;
  letter-spacing: -0.02em;
}

dd :deep(strong) {
  color: var(--paper);
  font: 600 calc(49 * var(--u)) / 1.08 Geist, sans-serif;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.05em;
}

.trail :deep(> blockquote) {
  position: absolute;
  inset: calc(610 * var(--u)) calc(39 * var(--u)) 0;
  display: flex;
  align-items: center;
  margin: 0;
  border-top: 1px solid #ffffff30;
  color: var(--gold);
  text-align: left;
}

.trail :deep(> blockquote p) {
  position: relative;
  margin: 0 0 calc(15 * var(--u)) calc(3 * var(--u));
  max-width: 62%;
  font: 600 calc(51 * var(--u)) / 1.1 Caveat, cursive;
  rotate: -4deg;
}

.trail :deep(> blockquote em) {
  font-style: normal;
}

/* The arrow from the quote to the marmot. Out of the flow, so it never wraps the quote. */
.trail :deep(> blockquote p)::after {
  content: '';
  position: absolute;
  bottom: calc(-22 * var(--u));
  left: calc(100% + 18 * var(--u));
  width: calc(105 * var(--u));
  height: calc(49 * var(--u));
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 105 49'%3E%3Cpath d='M3 19 Q42 47 97 6M77 6l22-2-9 21' fill='none' stroke='%23ffba7d' stroke-width='3.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center / contain no-repeat;
  rotate: 4deg;
}

.trail :deep(> blockquote)::after {
  content: '';
  position: absolute;
  right: calc(-18 * var(--u));
  bottom: calc(-8 * var(--u));
  width: calc(208 * var(--u));
  height: calc(155 * var(--u));
  background: url(/images/posts/markshape/marmot.svg) no-repeat center / contain;
}
</style>

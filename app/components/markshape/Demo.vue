<script setup lang="ts">
import { safeParse, type Issue } from 'markshape'
import { comark } from 'markshape/comark'
import { Nodes } from 'markshape/vue'
import { TrailCard, type Trail } from './trail-card'

// The example of the post's "Markdown" tab
const source = ref(`::trail-card{variant="outline" href="/hike"}
## Marmot Ridge Loop

Save the [map](/map) offline.

- Distance: **9 km** alpine loop
- Climb: **640 m** rocky climb
- Marmots: **Bold** summit marmots

> *Hide your trail mix.*
::
`)

// The card keeps the last Markdown that passed the schema, so a half-typed line shows its diagnostic beside a whole card
const trail = shallowRef<Trail>()
const issues = shallowRef<Pick<Issue, 'message'>[]>([])
const reader = comark()
let run = 0

watch(source, async (markdown) => {
  const id = ++run
  const blocks = await reader.read(markdown)
  // Comark parses asynchronously, so an older read can finish after a newer one
  if (id !== run) return
  const block = blocks.find(block => block.name === 'trail-card')
  if (!block) {
    issues.value = [{ message: 'No trail-card here. Start the block with ::trail-card and close it with ::' }]
    return
  }
  const result = safeParse(TrailCard, block)
  issues.value = result.issues
  if (result.success) trail.value = result.output
}, { immediate: true })
</script>

<template>
  <div
    v-if="trail"
    class="md-demo"
  >
    <div class="md-edit">
      <textarea
        v-model="source"
        aria-label="Markdown of the trail card"
        spellcheck="false"
      />
      <ul
        class="md-issues"
        role="status"
      >
        <li
          v-for="issue in issues"
          :key="issue.message"
        >
          {{ issue.message }}
        </li>
      </ul>
    </div>
    <div
      class="md-view"
      :data-stale="issues.length > 0 || undefined"
    >
      <MarkshapeTrailCard
        :href="trail.href"
        :variant="trail.variant"
        :title="trail.title"
        :stats="trail.stats"
      >
        <Nodes :of="trail.body" />
      </MarkshapeTrailCard>
    </div>
  </div>
</template>

<style scoped>
.md-demo {
  display: grid;
  gap: 1rem;
  height: 100%;
}

.md-edit {
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  min-height: 20rem;
}

textarea {
  resize: none;
  padding: 1rem;
  border: 1px solid var(--ui-border);
  border-radius: calc(var(--ui-radius) * 3);
  background: var(--ui-bg-muted);
  font: 0.8125rem / 1.7 var(--font-mono);
}

.md-issues {
  font-size: 0.8125rem;
  line-height: 1.5;
  color: var(--ui-error);
}

.md-issues li {
  margin-top: 0.5rem;
}

.md-view {
  align-self: center;
  width: 100%;
  max-width: 30rem;
  margin-inline: auto;
}

@media (min-width: 64rem) {
  .md-demo {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }
}
</style>

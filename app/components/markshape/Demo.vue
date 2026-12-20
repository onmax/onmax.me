<script setup lang="ts">
import { EditorPreview } from '@vite-hub/ui/editor-preview'
import { createMarkdownParser } from 'comark'
import { nodesOf, safeParse, type Issue, type Node } from 'markshape'
import { comark, sourceOf, type ComarkChild, type ComarkNode } from 'markshape/comark'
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
// Where each part of the card sits in the Markdown, as EditorPreview links them: "0" is the first block of the
// document, "0.2" the third block inside it
const paths = shallowRef<{ card: string, title?: string, stats?: string, body: (string | undefined)[] }>()
const parse = createMarkdownParser({ autoUnwrap: false, headingIds: false, autoClose: false })
const reader = comark()
// A comment is an array too, with null where an element has its name
const elements = (nodes: ComarkChild[]) => nodes.filter((node): node is ComarkNode => Array.isArray(node) && node[0] !== null)
let run = 0

watch(source, async (markdown) => {
  const id = ++run
  const blocks = elements((await parse(markdown)).nodes)
  // Comark parses asynchronously, so an older read can finish after a newer one
  if (id !== run) return
  const index = blocks.findIndex(node => node[0] === 'trail-card')
  const node = blocks[index]
  if (!node) {
    issues.value = [{ message: 'No trail-card here. Start the block with ::trail-card and close it with ::' }]
    return
  }
  const result = safeParse(TrailCard, reader.from(node))
  issues.value = result.issues
  if (!result.success) return
  const inside = elements(node.slice(2) as ComarkChild[])
  const at = (part?: Node) => {
    const child = part ? inside.indexOf(sourceOf(part)!) : -1
    return child < 0 ? undefined : `${index}.${child}`
  }
  trail.value = result.output
  paths.value = {
    card: `${index}`,
    title: at(nodesOf(result.output, 'title')[0]),
    stats: at(nodesOf(result.output, 'stats')[0]),
    body: result.output.body.map(at)
  }
}, { immediate: true })

// TrailCard is the component of the post's "Vue" tab and knows nothing about the editor, so the link goes on its
// elements once they are drawn. tabindex lets the keyboard reach each part: Enter moves the caret to its Markdown.
const view = useTemplateRef('view')
watchPostEffect(() => {
  const card = view.value?.querySelector('.trail')
  if (!card || !paths.value) return
  const { title, stats, body } = paths.value
  const link = (element: Element | null | undefined, path?: string) => {
    if (!element || !path) return
    element.setAttribute('data-source-path', path)
    element.setAttribute('tabindex', '0')
  }
  link(card.querySelector('h2'), title)
  card.querySelectorAll('dl > div').forEach((stat, item) => link(stat, stats && `${stats}.${item}`))
  card.querySelectorAll(':scope > dl ~ *').forEach((element, item) => link(element, body[item]))
})

// The card's links are whatever the reader types, and this site has no /hike to go to
function stay(event: MouseEvent) {
  if ((event.target as Element).closest('a')) event.preventDefault()
}
</script>

<template>
  <EditorPreview
    v-if="trail && paths"
    v-model="source"
    class="ui-sdk md-demo"
    :url="`trails.example${trail.href ?? ''}`"
    editor-label="Markdown of the trail card"
    preview-label="The trail card it renders"
  >
    <div
      ref="view"
      class="md-view"
      :data-source-path="paths.card"
      @click="stay"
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
    <template
      v-if="issues.length"
      #status
    >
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
    </template>
  </EditorPreview>
</template>

<style>
@import "@vite-hub/kit/styles/default.scoped.css" layer(kit);
@import "@vite-hub/ui/styles/core.css";

/* On a phone the block's name would break at its hyphen */
.md-demo .cev-name {
  white-space: nowrap;
}

/* The block is the document here, so its box goes and its name and props stay as a line above the Markdown */
.md-demo .cev-block {
  margin: 0;
  border: 0;
  border-radius: 0;
}

.md-demo .cev-bar {
  padding-inline: 0;
  border-bottom: 0;
}

.md-demo .cev-body {
  padding-inline: 0;
}

.md-demo .cev-block [data-comark-slot] {
  margin-inline: 0;
  padding-inline: 0;
}

/* The editor's grain texture tints only the block's width, which reads as a patch of another color */
.md-demo .vh-markdown-editor-content {
  background-image: none;
}

/* The block's line already sits above the title, so the title's own top margin is only a gap */
.md-demo .cev-body > :first-child {
  margin-top: 0.25rem;
}
</style>

<style scoped>
.md-demo {
  height: 100%;
  overflow: hidden;
  border: 1px solid var(--ui-border);
  border-radius: 0.75rem;
}

.md-issues {
  color: var(--ui-error);
}

.md-view {
  /* The outline of the linked part, in the card's own orange so it shows on the night sky */
  --vh-source-link: #ffba7d;
  width: min(100%, 30rem);
  margin: auto;
  padding: 1.5rem;
}
</style>

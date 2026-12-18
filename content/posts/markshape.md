---
title: "markshape: one schema for Markdown components"
description: "Describe a Markdown component once and get its reader, typed props, agent instructions, diagnostics, and writer."
publishedAt: 2026-12-18
---

If you build Markdown components that both people and agents write into, you end up describing the same block three times. `markshape` lets you describe a Markdown component once and get its reader, typed props, agent instructions, diagnostics that name the fix, and a Markdown writer.

```bash
npm install markshape
```

The code is at [words-with-agents/markshape](https://github.com/words-with-agents/markshape) and the docs are at [markshape.wordswithagents.com](https://markshape.wordswithagents.com). Every example here runs against version 0.0.1.

## One trail card, end to end

One block, four views: the schema that describes it, the component in Vue and in React, and the Markdown a person or agent writes. Under them that Markdown is live: edit it on the left and the card on the right follows.

::tabs
:::tabs-item{label="Schema" icon="logos:typescript-icon"}
```ts
import * as m from "markshape";

export const TrailCard = m.block("trail-card", {
  description: "Trail name, then one stat per line as Label: value.",
  props: {
    href: m.optional(m.pipe(m.string(), m.url())),
    variant: m.optional(m.picklist(["plain", "outline"]), "plain"),
  },
  fragments: {
    title: m.heading(),
    stats: m.pipe(
      m.list(m.entry({ label: m.text(), value: m.inline() })),
      m.minLength(1), m.maxLength(4),
    ),
    body: m.rest(),
  },
});
export type Trail = m.InferOutput<typeof TrailCard>;
```
:::

:::tabs-item{label="Vue" icon="logos:vue"}
```vue
<script setup lang="ts">
import { Nodes, propsOf } from "markshape/vue";
import { TrailCard } from "./trail-card";

defineProps(propsOf(TrailCard));
</script>

<template>
  <article :data-variant="variant">
    <h2>
      <a v-if="href" :href="href">{{ title }}</a>
      <template v-else>{{ title }}</template>
    </h2>
    <dl>
      <div v-for="s in stats" :key="s.label">
        <dt>{{ s.label }}</dt>
        <dd><Nodes :of="s.value" /></dd>
      </div>
    </dl>
    <slot />
  </article>
</template>
```
:::

:::tabs-item{label="React" icon="logos:react"}
```tsx
import { Nodes, type Props } from "markshape/react";
import type { Trail } from "./trail-card";
export const TrailCard = ({ variant, href, title, stats, children }: Props<Trail>) => (
  <article data-variant={variant}>
    <h2>{href ? <a href={href}>{title}</a> : title}</h2>
    <dl>{stats.map((s) => <div key={s.label}><dt>{s.label}</dt><dd><Nodes of={s.value} /></dd></div>)}</dl>
    {children}
  </article>
);
```
:::

:::tabs-item{label="Markdown" icon="simple-icons:markdown"}
```md
::trail-card{variant="outline" href="/hike"}
## Marmot Ridge Loop

Save the [map](/map) offline.

- Distance: **9 km** alpine loop
- Climb: **640 m** rocky climb
- Marmots: **Bold** summit marmots

> *Hide your trail mix.*
::
```
:::
::

::markshape-demo
::

That definition covers the attributes (`props`) and the Markdown inside (`fragments`). `m.heading()` grabs the title, `m.list(m.entry(...))` splits each bullet at its colon into plain-text `label` data and inline `value` nodes, and `m.rest()` collects any remaining Markdown.

## The problem

Keeping component content in Markdown lets people and agents edit the same text file without touching JSX. That leaves you writing a custom parser, component types, and agent docs separately, and they drift apart whenever a prop changes.

In `comark-ui`, three hand-written block readers took 2,435 lines (`charts`: 1,192, `annotate`: 773, `diff`: 470). Even a simple trail card ends up parsing `Label: value` items out of a raw slot and restyling `<ul>` with `:deep(ul)`.

## One schema, five outputs

A schema combines four kinds of atoms:

| Kind | Atoms |
| --- | --- |
| Props | `string`, `number`, `boolean`, `picklist`, `url`, or any Standard Schema validator |
| Fragments | `heading`, `paragraph`, `list`, `entry`, `table`, `code`, `image`, `link`, `quote`, `rest` |
| Inside a fragment | `text` (plain string), `inline` (bold, links, code), `number`, `picklist` |
| Limits and shape | `optional`, `variant`, `pipe` (`minLength`, `maxLength`, `maxWords`, `pattern`, `custom`) |

From that one schema, `markshape` produces five things:

**Reader.** `m.safeParse(TrailCard, block)` never throws. A block with a mistake keeps every valid fragment and lists problems in `issues`, so the page renders what it can. Passing `{ partial: true }` leaves unfinished fragments pending while a model streams.

**Component props.** `stats` arrives as `{ label: string; value: Nodes }[]` and only `m.rest()` goes to the default slot. Values the component branches on come in as data; formatted text comes in as nodes for `<Nodes>`. Vue wires props with `defineProps(propsOf(TrailCard))`; React and Svelte use `Props<Trail>`.

**Agent instructions.** `m.library([TrailCard]).prompt()` writes the syntax guide per block, loaded when an agent writes that block or hits a diagnostic:

```md
### `::trail-card`
Trail name, then one stat per line as Label: value.
Props: `href` (optional URL), `variant` (`"plain"` | `"outline"`, default `"plain"`).
Fragments: heading (`title`), 1 to 4 bullet items as `Label: value` (`stats`), optional body (`body`).
```

**Diagnostics.** Forget the colon in the second stat and you get a path (`["stats", 1]`) plus one sentence naming the block and the fix:

```text
trail-card "Marmot Ridge Loop", stats item 2: "Climb 640 m rocky climb" has no colon. Write it as "Climb: 640 m rocky climb".
```

**Writer.** `m.write(TrailCard, data)` writes typed data back to Markdown, so an editor form can change `variant` or a stat without touching the rest of the file.

The same schema works on fenced blocks or plain Markdown files (front matter as `props`, body or `##` sections as `fragments`), and `npx markshape "docs/**/*.md"` checks files from the command line.

## First consumer

`comark-ui` is the first consumer: its `diff`, `charts`, and `annotate` readers now validate through schemas in [comark-ui#585](https://github.com/onmax/comark-ui/pull/585), and their existing tests pass with the same messages. The tree-reading code went from 2,435 lines to 1,115, and the rules that were spread through it are now 1,341 lines of schema (2,456 total). What changed is where a rule lives: one schema per block, next to its description and example. Words With Agents' own skill files come next, as the first plain-Markdown consumer.

## FAQ

### Why not Markdoc or MDX?

Markdoc uses its own `{% %}` syntax and checks tag attributes and allowed child types, not patterns inside a child such as `Label: value` items. MDX embeds JSX inside Markdown, which turns content into code and breaks plain Markdown editing. `markshape` keeps component content in Markdown and validates the shape inside it.

### Is it a standard?

Not yet. Calling a library a standard when only one ecosystem uses it would be premature. It becomes one when someone else writes an adapter or a binding against the public interface.

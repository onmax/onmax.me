---
title: "markshape: one schema for Markdown components"
description: "Describe a Markdown component once and get its reader, typed props, agent instructions, diagnostics, and writer."
publishedAt: 2026-12-18
---

If you build Markdown components that both people and agents write into, you end up describing the same block three times. `markshape` lets you describe a Markdown component once and get its reader, typed props, agent instructions, diagnostics that name the fix, and a Markdown writer.

![A trail card for Marmot Ridge Loop at sunset over a mountain lake. A Markdown list becomes three columns with icons: a 9 km alpine loop, a 640 m rocky climb and bold summit marmots. The quote “Hide your trail mix.” appears in handwriting beside a marmot holding a bag of snacks.](/images/posts/markshape-trail-card.webp){width=1600 height=1800}

```bash
npm install markshape
```

The code is at [words-with-agents/markshape](https://github.com/words-with-agents/markshape) and the docs are at [markshape.wordswithagents.com](https://markshape.wordswithagents.com). Every example here runs against version 0.0.1.

## The problem

Keeping component content in Markdown lets people and agents edit the same text file without touching JSX. That leaves the author writing a custom parser, repeating the shape as component types, and documenting the syntax for agents. Whenever a prop changes, those three descriptions drift apart.

In `comark-ui`, three hand-written block readers alone take 2,435 lines (`charts`: 1,192, `annotate`: 773, `diff`: 470). Even a simple trail card ends up parsing `Label: value` items out of a raw slot and restyling `<ul>` with `:deep(ul)`.

## One trail card, end to end

One block, five views: the Markdown a person or agent writes, the schema that describes it, the component in Vue and in React, and the card a reader sees.

::tabs
:::tabs-item{label="Markdown" icon="simple-icons:markdown"}
```md
::trail-card{variant="outline" href="/routes/marmot-ridge"}
## Marmot Ridge

Download [the map](/maps/marmot.pdf) before you lose signal.

- Distance: **8** km
- Climb: 320 m
::
```
:::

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

:::tabs-item{label="Rendered card" icon="lucide:eye"}
::::card{title="Marmot Ridge"}
Download [the map](#one-trail-card-end-to-end) before you lose signal.

Distance
: **8** km

Climb
: 320 m
::::
:::
::

That definition covers the attributes (`props`) and the Markdown inside (`fragments`). `m.heading()` grabs the title, `m.list(m.entry(...))` splits each bullet at its colon into plain-text `label` data and inline `value` nodes, and `m.rest()` collects any remaining Markdown.

## What the schema can say

Atoms group into four kinds:

| Kind | Atoms |
| --- | --- |
| Props | `string`, `number`, `boolean`, `picklist`, `url`, or any Standard Schema validator |
| Fragments | `heading`, `paragraph`, `list`, `entry`, `table`, `code`, `image`, `link`, `quote`, `rest` |
| Inside a fragment | `text` (plain string), `inline` (keeps bold, links, code), `number`, `picklist` |
| Limits and shape | `optional`, `variant`, `pipe` with `minLength`, `maxLength`, `maxWords`, `pattern`, and `custom` |

Options narrow the grammar inside a fragment, such as `m.entry({ label: m.text(), value: m.inline() }, { separator: ";" })` for a word, a semicolon, and a value. Wrapping any fragment in `m.pipe()` adds limits, such as `m.pipe(m.paragraph(), m.maxWords(40))` for a size cap.

## Five things from one schema

### The reader

Pass a parsed block to `m.safeParse(TrailCard, block)`:

```ts
const { output, issues } = m.safeParse(TrailCard, block);
```

`safeParse` returns the typed output and an array of issues, and never throws. When a block has a mistake, it keeps every valid fragment and records the problems in `issues`, so the page still renders what it can.

### Component props

The schema types your renderer's props, as the Vue and React tabs above show. In Vue, `defineProps(propsOf(TrailCard))` declares the props from the schema, because Vue's compiler cannot resolve an inferred type inside `defineProps<Trail>()`. In React, `Trail` plugs into `Props<Trail>`, where `body` arrives as `children`. `<Nodes>` renders inline fragments (named `Nodes` since React uses `Fragment`).

Svelte gets them from `markshape/svelte`, with `body` mapped to a snippet:

```svelte
<script lang="ts">
  import { Nodes, type Props } from "markshape/svelte";
  import type { Trail } from "./trail-card";
  let { variant, href, title, stats, children }: Props<Trail> = $props();
</script>
<article data-variant={variant}>
  <h2>{#if href}<a {href}>{title}</a>{:else}{title}{/if}</h2>
  <dl>{#each stats as s (s.label)}<div><dt>{s.label}</dt><dd><Nodes of={s.value} /></dd></div>{/each}</dl>
  {@render children?.()}
</article>
```

`stats` arrives as `{ label: string; value: Nodes }[]`, and only `m.rest()` goes to the default slot. One rule splits them: if the component branches on it, it is data; if a writer can bold it, it is nodes. Bold `**8**` reaches `<dd>` without parsing text or `:deep(ul)`.

### Agent instructions

`m.library([TrailCard]).prompt()` generates short Markdown instructions per block: its description, its props, and its fragments in order with their limits:

```md
### `::trail-card`
Trail name, then one stat per line as Label: value.
Props: `href` (optional URL), `variant` (`"plain"` | `"outline"`, default `"plain"`).
Fragments: heading (`title`), 1 to 4 bullet items as `Label: value` (`stats`), optional body (`body`).
```

Give the block an `example` and it is checked against the schema and printed below these lines. Instructions load per block when an agent writes that block or hits a diagnostic, keeping unused specs out of the prompt.

### Diagnostics

If a writer or agent forgets the colon in the second stat and writes `- Climb 320 m`, `markshape` produces:

```text
trail-card "Marmot Ridge", stats item 2: "Climb 320 m" has no colon. Write it as "Climb: 320 m".
```

Each diagnostic is one sentence that names the block the way a reader finds it and states the fix. Every issue also carries a structured path such as `["stats", 1]` for linters and editors.

### Writing Markdown

`m.write(TrailCard, data)` writes a block back to Markdown from typed data through the same adapter. An editor form updates `variant` or a stat without touching the rest of the file.

## Where a block lives: three adapters

A schema describes a block's content; an adapter says where the block sits in a file. The same `TrailCard` schema works across three adapters.

### Comark

`markshape/comark` reads `::name{...}` fences and takes `props` from their attributes, so one file can hold many small blocks, as shown above.

### Plain Markdown

`markshape/markdown` uses no fences and no new syntax. A file is one block: its front matter is `props` and its body is `fragments`, like `trails/marmot-ridge.md`:

```md
---
variant: outline
href: /routes/marmot-ridge
---
## Marmot Ridge

Download [the map](/maps/marmot.pdf) before you lose signal.

- Distance: **8** km
- Climb: 320 m
```

For several blocks in one plain file, `markdown({ name: "faq", split: "h2" })` reads each `##` section as one block, which fits a changelog or an FAQ. Because it reads an mdast tree, every issue carries a line number. Files agents already read share this shape: a `SKILL.md` or an `AGENTS.md` is plain Markdown with front matter and expected sections, and one schema can check it.

### Front matter

Front matter is the props half of the plain-Markdown adapter. `m.frontmatter(props)` covers files where only the YAML matters.

The adapter interface is public (a block is a name, props, and child nodes), so `remark-directive` or Markdoc tags can be added outside the core.

## Streaming

Pass `{ partial: true }` to `m.safeParse(TrailCard, block, { partial: true })` while a model is still writing. Fragments that have not arrived yet come back as pending instead of raising issues, so the card renders what exists and reports problems only when the block closes. With Comark, this uses its auto-close.

## The command line

Words With Agents tools share one shape: package, CLI, docs, and an agent skill. `npx markshape "docs/**/*.md"` checks files against the schemas in `markshape.config.ts` and prints one sentence per problem, shaped by `readerly` for a person, an agent, or CI, with `--json` for programs. `npx markshape prompt trail-card` prints one block's agent instructions.

```bash
npx markshape "docs/**/*.md"
npx markshape "docs/**/*.md" --json
npx markshape prompt trail-card
```

## How it is built

`markshape` follows Valibot's API design: one small function per atom, `pipe()` for limits, inferred TypeScript types, and tree-shakeable modules, with no Valibot dependency.

Every block implements Standard Schema, and `props` accepts any Standard Schema validator such as Valibot or Zod. `markshape` also generates JSON Schema for `props` only, giving visual editors attribute panels while leaving the Markdown body to the fragment atoms.

One package ships separate entry points: `markshape`, `markshape/comark`, `markshape/markdown`, `markshape/vue`, `markshape/react`, and `markshape/svelte`. `markshape/doctor` reports the same issues through [Vite Doctor](https://markshape.wordswithagents.com/integrations/vite-doctor).

## Where the ideas come from

Several projects shaped `markshape`:

- OpenUI by Thesys defines an allowed component library, generates model instructions, streams partial output, and feeds errors back to the model. `markshape` borrows that loop while keeping Markdown instead of OpenUI Lang.
- The W3C Open UI community group gives us the idea of component anatomy for describing what a component is made of, modeled here as fragments.
- Markdoc separates validation from rendering and checks tag attributes and child types, stopping short of patterns inside children such as `Label: value` list items.
- Valibot and Standard Schema inform the composable atoms and keep scalar prop validators interoperable across libraries.

## First consumer

`comark-ui` is the first consumer: its `diff`, `charts`, and `annotate` readers now validate through schemas in [comark-ui#585](https://github.com/onmax/comark-ui/pull/585), and their existing tests pass with the same messages. The port drove new atoms for nested blocks, free table columns and checks across fragments. The code that reads the tree went from 2,435 lines to 1,115, and the rules that were spread through it are now 1,341 lines of schema, so the total barely moved (2,456). What changed is where a rule lives: one schema per block, next to its description and example. Words With Agents' own skill files come next, as the first plain-Markdown consumer.

## Later

- MDX support, since embedding JSX turns Markdown content into code.
- A visual editor and a UI component set, though JSON Schema for `props` and `m.write()` prepare for them.
- A Words With Agents guide on the idea once the first consumers are running.

## FAQ

### Why not Markdoc or MDX?

Markdoc uses its own `{% %}` syntax and checks tag attributes and allowed child types without validating patterns inside a child, such as `Label: value` list items. MDX embeds JSX inside Markdown, which turns content into code and breaks plain Markdown editing. `markshape` keeps component content in Markdown and validates the shape inside it.

### Why not run Valibot or Zod on the AST?

Validating a raw AST by array index breaks as soon as a writer adds a blank line or moves a paragraph. Errors come back as raw paths like `children[3].children[2]`, which are hard for both people and agents to fix. You can still use Valibot or Zod inside `props` for scalar values.

### How is this different from the `markdown-schema` package on npm?

`markdown-schema` starts from a template document and returns structured data. `markshape` starts from a component, and the same schema also types the renderer and writes the agent's instructions. On whole plain files the two overlap, since both check document structure.

### What happens to `comark-blocks` and `defineBlocks`?

`markshape` schemas replace the content rules currently written in `defineBlocks`. That is a breaking change for existing `comark-blocks` users, so it ships with a migration guide in [comark-ui#589](https://github.com/onmax/comark-ui/pull/589).

### Why props and not slots?

Framework slots cannot be typed from a schema and cannot carry a list of structured items like `stats`. The rule passes parsed data and named `Nodes` fragments as typed props, leaving only `m.rest()` for the default slot (`children` in React, a snippet in Svelte).

### Why no new syntax for components in plain Markdown?

Using HTML comments as delimiters would reinvent fences poorly. A whole file and a heading section are boundaries Markdown already has, so existing tools handle them without special parsers. If you need small components mid-paragraph, that is what Comark is for.

### Where are line numbers?

In plain Markdown, every issue carries a line number because the adapter reads an mdast tree with positions. Comark nodes carry no positions yet, so inside a renderer `markshape` identifies the block by its heading or title. The CLI reads the file, so it adds the line of the fence's opening `::name`.

### Is it a standard?

Not yet. Calling a library a standard when only one ecosystem uses it would be premature. It becomes one when someone else writes an adapter or a binding against the public interface.

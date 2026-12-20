import * as m from 'markshape'

// The schema the markshape post shows in its "Schema" tab, used here for real
export const TrailCard = m.block('trail-card', {
  description: 'Trail name, then one stat per line as Label: value.',
  props: {
    href: m.optional(m.pipe(m.string(), m.url())),
    variant: m.optional(m.picklist(['plain', 'outline']), 'plain')
  },
  fragments: {
    title: m.heading(),
    stats: m.pipe(
      m.list(m.entry({ label: m.text(), value: m.richText() })),
      m.minLength(1), m.maxLength(4)
    ),
    body: m.richText()
  }
})
export type Trail = m.InferOutput<typeof TrailCard>

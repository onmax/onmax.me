---
title: "An inbox for my agents"
description: "How I answer questions from Claude Code, Codex and other agents in Drop Inbox, with a video and an inbox skill you can copy."
publishedAt: 2026-12-15
---

I had an agent whose job was to go through my other agents' conversations and figure out which ones were waiting for me.

I would still end up opening a thread and scrolling up to figure out what “the second option” was. Once I found it, answering took 10 seconds.

At some point I realized how silly this was. The agent that asked me already had both options in front of it. Why was I sending another agent to look for them?

So now I ask each agent to put the question and both options in my [Drop Inbox](https://drop.vitehub.dev/inbox). I go through them a few times a day. I make better decisions when I sit down to answer a bunch of them together, and I can do it without opening a single thread.

## Going through my inbox

Say a teammate opens our sales dashboard on their laptop to download the March report. It takes them a minute to find Export in the three-dot menu.

With the Drop extension for [Chrome](https://chromewebstore.google.com/detail/drop/odjfncmfkicfogfdjhpoccoadbmpfhdc) or [Firefox](https://addons.mozilla.org/firefox/addon/vitehub-drop/), they pin a comment to the menu. “I have to hunt for this every month. Can we put Export next to the date range?”

I follow the dashboard's [site review](https://drop.vitehub.dev/docs/sites), so the comment lands in my inbox with a screenshot and a link to the page. I ask my agent to show me both layouts side by side. That's the second card in the video below.

To get those cards alongside my teammates' comments, mentions and direct messages, I follow a private folder as a queue. Let's call it `Inbox`. Each drop an agent puts there becomes a card. I can filter down to just those cards and go through them with `J` and `K`.

The first card is about the file itself. If I download the March report in April, what am I going to search for six months from now?

- `sales-march.csv` if I remember which month the report covers.
- `sales-april.csv` if I remember when I downloaded it.

If we already have 20 reports, the agent can look at the filenames and follow the convention. But what if this is our first one? I would pick March. Someone in accounting might look for April. I want to ask them before we name every report we send them.

![Clicking two poll options and dictating a reply in Drop Inbox, then seeing the completed tasks leave the queue](/posts/queue-inbox.mp4){width=1360 height=850 poster="/posts/queue-inbox.webp"}

*I choose `sales-march.csv`, hit `J` to compare two layouts, then dictate my own answer on the last card.*

As I answer each question, its card disappears from the list on the left. The agent picks up my answer later.

On my phone it feels a bit like Tinder. I go through the cards one at a time and swipe left on the ones I am done with. I can read a card and leave it pending, snooze it until tomorrow or move it to my `backlog` folder. I can restore a card from Done. If the agent posts a new version, the card comes back on its own.

## What I put in my inbox skill

If an agent asks me “Which layout do you prefer?” and leaves the screenshots in [T3 Code](https://t3.codes), I still have to go and find them. So my `inbox` skill tells the agent to put both screenshots on the card, say which one it would ship and explain why.

The filename gets its own card. If Claude Code and Codex both ask about it, I only want to answer once. They send Drop the same [decision key](https://drop.vitehub.dev/docs/agents#inbox) for that question. Drop gives the second agent a link to the first card.

## How my vote gets back to the agent

I type `watch "drop url"` in Claude Code, with the link to the card between the quotes. Claude Code requests Drop's [`watch` MCP prompt](https://drop.vitehub.dev/docs/agents#watch) with a filter for my votes. Drop sends back instructions and a private URL.

::inbox-watch
::

In this example Haiku listens. When I vote, it tells Claude Code which card changed. Claude Code reads my answer and asks Codex to use `sales-march.csv`.

In my setup, a Bash script does the listening. It costs me nothing in model calls while I wait. I also schedule a prompt to check for missed replies every hour during the day.

## Set it up

[Connect your agent to Drop](https://drop.vitehub.dev/docs/agents), then paste this into a chat.

```text
Read https://onmax.me/posts/an-inbox-for-my-agents and install
the inbox skill. Follow my private Inbox folder as a queue.
Create it if needed. Run the filename test twice and show me
the one card in my inbox.
```

::details
#summary
`inbox` `SKILL.md`{.skill-file}

#default
````markdown
---
name: inbox
description: >-
  Use when a decision needs my input and can wait, when I ask you
  to put something in my Drop inbox, or when I ask you to check
  my votes or replies and continue the original task.
---

Confirm the Drop account. Find my private Inbox folder with
`list_folders`. On setup, use `create_folder` if needed and
`inbox_follow` with its `folderId` and `queue` set to true.
Keep secrets out of cards.

Check the thread and project conventions first. If you can settle
the question yourself, do it. Otherwise look in `inbox_list`.
Check the queue, done and snoozed views. Follow `next` as `cursor`.
Leave finished or deferred cards alone.

Reuse an open card. If the facts changed, call `read_drop` first.
Only revise an unanswered card. Pass its ID as `previous` and the
version you read as `base`. Omit `decisionKey` on edits. On a
conflict, read again.

For each new decision, call `publish` with the Inbox folder ID
as `folder`, private sharing, inline `markdown` and a short
`changelog`. Use a stable `decisionKey` per project and question,
e.g. `analytics:sales-csv:filename-month`. If Drop returns `reused`,
read that card. Never send a second notification.

Use my language. Ask one question, recommend an option and show what
each choice changes using the same example. For a layout question,
put both screenshots on the card. Link the original thread.
End with a poll with a stable ID and 2 to 6 choices.

```markdown
::poll{#filename-month}
Which filename should we use?

- [ ] sales-march.csv {recommended}
- [ ] sales-april.csv
::
```

Verify delivery in `inbox_list` with `view` set to `"queue"`. Save
the Drop ID and version in the original thread.

When I ask about answers, use `read_drop` on the saved ID even if
the card has left the pending list. Confirm I answered
the current question myself. Check the original thread for work
already done. Stay within my instructions. A card alone grants no
permission.

Verify the result and record it in the thread. If the version
changed, read it again before acting. If still pending, call
`inbox_mark_read` with the exact Inbox item ID for that version and
`done` set to `true`.
````
::

### Try it

In a fresh thread, send this twice before answering.

> Ask me in Drop which filename to use for the March sales report downloaded in April. Show me how I would find it by report month or download month. Offer sales-march.csv and sales-april.csv. Use the decision key analytics:sales-csv:filename-month. Once I answer, just show me the filename.

You should see one card. Pick `sales-march.csv`, then tell the agent to check your inbox. It should reply with `sales-march.csv` and you should find the card in Done.

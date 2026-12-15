---
title: "An inbox for my agents"
description: "How I answer questions from Claude Code, Codex and other agents in Drop Inbox, with a video and an inbox skill you can copy."
publishedAt: 2026-12-15
---

I think I just reinvented email for my agents.

All my agents send their questions to the same [Drop Inbox](https://drop.vitehub.dev/inbox). I go through it a few times a day. I reply there and the agent that asked me gets back to work.

I used to have an agent read through all my other agents' conversations to figure out who was waiting for me. Then I would open [T3 Code](https://t3.codes) and scroll up to find out what “the second option” was.

At some point I realized how silly this was. The agent asking me already had both options in front of it. Why didn't it just send them to me?

I make better decisions when I sit down to answer a few questions together. And I can do that without opening a single T3 Code thread.

## Going through my inbox

Say I'm setting up a new JavaScript starter. I ask Claude Code to install Prettier and send me any style choices we haven't agreed on yet.

The first question in my inbox is “Semicolons or no semicolons?”

- `orderPizza('pineapple')`
- `orderPizza('pineapple');`

If you want to argue about the pineapple, send me a separate card.

If there's already a Prettier config, the agent can just read it. Here we're picking the default for every project we start from this template. I vote for no semicolons.

The next message is about a completely different project. A teammate opens our sales dashboard on their laptop to download the March report. It takes them a minute to find Export in the three-dot menu.

With the Drop extension for [Chrome](https://chromewebstore.google.com/detail/drop/odjfncmfkicfogfdjhpoccoadbmpfhdc) or [Firefox](https://addons.mozilla.org/firefox/addon/vitehub-drop/), they pin a comment to the menu. “I have to hunt for this every month. Can we put Export next to the date range?”

I follow the dashboard's [site review](https://drop.vitehub.dev/docs/sites), so I get the comment in Drop with a screenshot and a link to the page. I ask my agent to try the change and send me both layouts.

A few minutes later, there's a message from the agent in the same inbox as my teammate's comment. “Where should Export go?” I can see the two screenshots and pick one right there. That's the second card in the video.

![Clicking two poll options and dictating a reply in Drop Inbox, then seeing the completed tasks leave the queue](/posts/queue-inbox.mp4){width=1360 height=850 poster="/posts/queue-inbox.webp"}

*I vote for no semicolons, hit `J` to compare two layouts, then dictate my own answer on the last card.*

I use `J` and `K` to move between messages. Each question leaves the list on the left as I answer it. I can also reply to comments, mentions and direct messages here.

On my phone it feels a bit like Tinder. I go through the cards one at a time and swipe left on the ones I am done with. I can read a card and leave it pending, snooze it until tomorrow or move it to a subfolder. I can restore a card from Done. If the agent posts a new version, the card comes back on its own.

## What I put in my inbox skill

I give every agent the same `inbox` skill. It tells them how to send me a private message through [Drop's MCP server](https://drop.vitehub.dev/docs/agents#inbox).

The question goes in the subject. The agent puts everything I need to answer in the body, including what it would do and why. If I can answer the Prettier question now but want to ask a teammate about the layout, I can leave just the layout in my inbox.

If Claude Code already asked me about semicolons, Codex can find that message and use my answer. I only have to answer once.

## How my vote gets back to the agent

I type `watch "drop url"` in Claude Code, with the link to the card between the quotes. Claude Code requests Drop's [`watch` MCP prompt](https://drop.vitehub.dev/docs/agents#watch) with a filter for my votes. Drop sends back instructions and a private URL.

::inbox-watch
::

In this example Haiku listens. When I vote, it tells Claude Code which card changed. Claude Code reads my answer and asks Codex to set `semi` to `false` in the starter's Prettier config.

I use a Bash script to listen so I can leave it running without paying for model calls. I also schedule a prompt to check for missed replies every hour during the day.

## Set it up

[Connect your agent to Drop](https://drop.vitehub.dev/docs/agents) and send it this once.

```text
Read https://onmax.me/posts/an-inbox-for-my-agents and install
the inbox skill. Set up delivery to my private Drop inbox.
Run the Prettier test twice and show me the one message.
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

Send all my agents' questions to the same private Drop inbox.
Confirm the account. Use `inbox_list` to get `queues` and verify
ownership and privacy with `list_folders`. Reuse the configured
destination by ID, regardless of its name. If several fit and
none is configured, ask once which to use.

Only during setup, if none exists, call `create_folder` with a
descriptive `title`, `share` set to `private`, `lifetime` set to
`keep` and a `keepReason` explaining what the folder stores.
Follow it with `inbox_follow` using its `folderId` and `queue`
set to true. Verify it in `queues`. Save the ID for this account.
Keep secrets out of messages.

Check the thread and project conventions first. If you can settle
the question yourself, do it. Otherwise look in `inbox_list`.
Check the queue, done and snoozed views. Follow `next` as `cursor`.
Leave finished or deferred cards alone.

Reuse an open card. If the facts changed, call `read_drop` first.
Only revise an unanswered card. Pass its ID as `previous` and the
version you read as `base`. Omit `decisionKey` on edits. On a
conflict, read again.

For each new decision, call `publish` with the verified ID
as `folder`, private sharing, inline `markdown` and a short
`changelog`. Use a stable lowercase `decisionKey` per project and question,
e.g. `js-starter:prettier:semi`. If Drop returns `reused`,
read that card. Omit `notify` and `images`. Use private links to
already uploaded images in the Markdown.

Use my language. Make the question the title. Recommend an option
and show what each choice changes using the same example. For a
layout question, include both screenshots. Link the original thread.
End with a poll with a stable ID and 2 to 6 choices.

```markdown
::poll{#prettier-semi}
Semicolons or no semicolons?

- [ ] No semicolons {recommended}
- [ ] Use semicolons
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

> We're setting up a new JavaScript starter. Ask me in Drop whether Prettier should add semicolons. Show me both versions of `orderPizza('pineapple')`. Once I answer, tell me which Prettier setting you'd use.

You should see one card. Pick “No semicolons”, then tell the agent to check your inbox. It should reply with `semi: false` and you should find the card in Done.

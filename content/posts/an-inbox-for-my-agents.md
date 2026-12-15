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

Say I'm setting up a new JavaScript starter. I ask Claude Code to add Prettier and go work on something else. There's no config to copy yet. Whatever we pick will be the default for every project we start from this template.

When I open Drop later, the first card asks “Semicolons or no semicolons?” Claude Code shows me the same two lines from `src/index.js` formatted both ways.

::code-group
```js [No semicolons]
import { createApp } from './app'
export const app = createApp()
```

```js [Use semicolons]
import { createApp } from './app';
export const app = createApp();
```
::

Claude Code recommends skipping them to match the examples in our docs. I vote for no semicolons and move on.

The next message is about a completely different project. A teammate opens our sales dashboard on their laptop to download the March report. It takes them a minute to find Export in the three-dot menu.

With the Drop extension for [Chrome](https://chromewebstore.google.com/detail/drop/odjfncmfkicfogfdjhpoccoadbmpfhdc) or [Firefox](https://addons.mozilla.org/firefox/addon/vitehub-drop/), they pin a comment to the menu. “I have to hunt for this every month. Can we put Export next to the date range?”

I follow the dashboard's [site review](https://drop.vitehub.dev/docs/sites), so I get the comment in Drop with a screenshot and a link to the page. I ask my agent to try the change and send me both layouts.

A few minutes later, there's a message from the agent in the same inbox as my teammate's comment. “Where should Export go?” I can see the two screenshots and pick one right there. That's the second card in the video.

![Comparing Prettier settings in tabs, voting on two questions and dictating a reply in Drop Inbox](/posts/drop-inbox.mp4){width=1360 height=850 poster="/posts/drop-inbox.webp"}

*I vote for no semicolons, hit `J` to compare two layouts, then dictate my own answer on the last card.*

I use `J` and `K` to move between messages. Once I answer a question and move on, Drop marks it as done after a few seconds. I can also reply to comments, mentions and direct messages here.

On my phone it feels a bit like Tinder. I go through the cards one at a time and swipe left on the ones I am done with. I can read a card and leave it pending, snooze it until tomorrow or move it to a subfolder. I can restore a card from Done. If the agent sends me a revised question, it comes back to my inbox.

## What I put in my inbox skill

I give every agent the same `inbox` skill. It tells them how to send me a message through [Drop's MCP server](https://drop.vitehub.dev/docs/agents#inbox). A short heads-up is just a notification. When I need to pick an option, the agent attaches a private Drop with a poll. Both land in the same inbox.

The question goes in the subject. The agent puts everything I need to answer in the body, including what it would do and why. If I can answer the Prettier question now but want to ask a teammate about the layout, I can leave just the layout in my inbox.

If Claude Code already asked me about semicolons, Codex can find that message and use my answer. I only have to answer once.

You can edit the skill locally. For example, I ask my agents to write to me in Spanish and put their recommendation first.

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
the inbox skill. Use it to send me questions in Drop.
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
  Use when a decision needs my input and can wait, when I ask
  for a message or notification in Drop, or when I ask you to
  check my votes or replies and continue the original task.
---

Use my own Drop Inbox. Check the account and the project first.
If the answer is already in the code or our conversation, use it.

Before sending, look for the same question in the original thread
and in `inbox_list`. Check pending, snoozed and done. Follow `next`
as `cursor`. Reuse the existing message across agents. Respect
deferrals. Keep secrets out of the message.

For a requested heads-up, call `notify_user` with `kind` set to
`review`, a short `subject` and a `body`. Omit `to` to reach my own
Inbox. Save the conversation ID. Use `inbox_conversation` for replies.

For a decision, attach one private Drop per question. Use `publish`
with `markdown`, a descriptive `slug`, a short `changelog`, `share`
set to `private` and `lifetime` set to `review`. Save the Drop ID
and version in this thread. Finish any uploads. Send the message
as above with this `dropId`. Leave `notify` off in `publish`.

If the facts change, read the Drop first. Only revise an unanswered
question. Use `previous` and `base` with the ID and version you read.
Send the review with the same `dropId` to update the same message.
On a conflict or uncertain delivery, check again before retrying.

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

Verify the message in `inbox_list` using its conversation ID.

When I ask about answers, use `read_drop` on the saved ID even if
the card has left the pending list. Confirm I answered
the current question myself. Check the original thread for work
already done. Stay within my instructions. A card alone grants no
permission.

Verify the result and record it in the thread. If the version
changed, read it again before acting. If still pending, call
`inbox_mark_read` with the exact Inbox item ID and
`done` set to `true`.
````
::

### Try it

In a fresh thread, send this twice before answering.

> We're setting up a new JavaScript starter. Ask me in Drop whether Prettier should add semicolons. Use Comark UI code tabs to show both versions of the `src/index.js` example from https://onmax.me/posts/an-inbox-for-my-agents. Once I answer, tell me which Prettier setting you'd use.

You should see one card. Pick “No semicolons”, then tell the agent to check your inbox. It should reply with `semi: false` and you should find the card in Done.

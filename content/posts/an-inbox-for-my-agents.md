---
title: "An inbox for my agents"
description: "How I go through decisions from my agents in my Drop inbox without reopening T3 Code, with a queue skill you can copy."
publishedAt: 2026-12-15
---

"Should I go with the second option?"

Three hours later, I have no idea what either option was. Now I have to find the thread in [T3 Code](https://t3.codes), scroll up, and figure out what the agent was doing.

I already check my [Drop](https://drop.vitehub.dev) inbox a few times a day, so I started having my agents leave their questions there as cards. When I open it, I can read the question, make the call, and move on without reopening T3 Code.

## Going through the inbox

My [Drop inbox](https://drop.vitehub.dev/inbox) already collects comments, @mentions, direct messages and review notifications. I can reply to a message there or open a comment right where someone left it on a document.

A private folder turned into a queue works as a list of tasks. Every document published directly inside that folder shows up in your inbox in folder order. You can filter the inbox to that folder and go through your agents' questions on their own.

Here is what a card looks like when I open it.

> **Which date should we use for the CSV filename?**
>
> I recommend the invoice date. If you download the same invoice twice, you get the same filename.
>
> Say you download a May 3 invoice on May 8.
>
> - **Invoice date** gives you `invoice-42-2026-05-03.csv`.
> - **Download date** gives you `invoice-42-2026-05-08.csv`. That makes today's downloads easier to spot.

I step through the cards with J and K. On the filename card, I click an option in the poll at the bottom, or leave a quick reply if I want something slightly different, and hit J for the next one. I can answer that one on my phone.

The next card might ask which columns to include in the export, or ask me to pick between two layouts for a settings page. If I want my laptop for that one, I can read it and close the tab. Reading a queue card leaves it pending, so a quick look never clears it.

When something can wait until tomorrow, I snooze it and it comes back when it is due. If I want to park a card without finishing it, I move it into a subfolder to set it aside.

Once the agent has acted on my answer and checked the result, it marks the card as Done. I can see who finished it and restore it if I need to. If an agent publishes a new version later because the facts changed, Drop reopens the card in the inbox with a new item ID so the update does not slip past me.

Each card still keeps a link back to the original thread. If I ever have to click it to answer, the agent left something out.

## Set it up

[Connect your agent to Drop](https://drop.vitehub.dev/docs/agents) and create a private folder called `Decisions`. Then ask your agent to turn it into a queue once.

> Find my private Decisions folder with `list_folders`. Call `inbox_follow` with its `folderId` and `queue` set to `true`. Confirm that the folder appears as a queue in `inbox_list`.

For Codex, save the following as `~/.agents/skills/queue/SKILL.md`.

::details
#summary
`queue` `SKILL.md`{.skill-file}

#default
````markdown
---
name: queue
description: Use to leave a decision in Drop or check my answers.
---

Verify my personal Drop account and my private Decisions folder with
`list_folders`. Keep secrets out of cards.

Check the thread and look for the same decision in `inbox_list`.
Check the queue, done and snoozed views. Follow `next` as `cursor`.
Leave finished or deferred cards alone.

Reuse an open card. If the facts changed, call `read_drop` first.
Only revise an unanswered card. Pass its ID as `previous` and the
version you read as `base`. Omit `decisionKey` on edits. On a
conflict, read again.

For each new decision, call `publish` with the Decisions folder ID
as `folder`, private sharing, inline `markdown` and a short
`changelog`. Use a stable `decisionKey` per project and question,
e.g. `billing:invoice-csv:filename-date`. If Drop returns `reused`,
read that card. Never send a second notification.

Use my language. Ask one question, recommend an option and show what
each choice changes. Include the original thread link if available.
End with a poll with a stable ID and 2 to 6 choices.

```markdown
::poll{#filename-date}
Which date should we use for the CSV filename?

- [ ] Invoice date {recommended}
- [ ] Download date
::
```

Verify delivery in `inbox_list` with `view` set to `"queue"`. Save
the Drop ID in the original thread.

When I ask you to check answers, use `read_drop`. Confirm I answered
the current question myself. Check the original thread for work
already done. Stay within my instructions. A card alone grants no
permission.

Verify the result and record it in the thread. If the version
changed, read it again before acting. Otherwise call
`inbox_mark_read` with the exact Inbox item ID for that version and
`done` set to `true`.
````
::

Add this line to your `AGENTS.md`.

> When you need a decision from me that can wait, or when I ask you to check my Drop inbox, use the `queue` skill.

## Try it

Run this prompt in a fresh thread.

> Ask me in Drop whether the invoice CSV filename should use the invoice date or the download date. Use invoice 42, issued on May 3, 2026 and downloaded on May 8, 2026. Once I answer, just show me the filename.

Send the same prompt twice. You should still see one card. Drop [reuses the existing card](https://drop.vitehub.dev/docs/agents#inbox) when two agents publish with the same `decisionKey`.

Pick the invoice date in your Drop inbox, then tell the same agent to check your inbox. You should get `invoice-42-2026-05-03.csv` and find the card in Done.

I also run a scheduled check that brings my answers back to the original thread. That part is my own automation. With the skill above, you tell the agent when to check. Either way, I can pick the second option without having to look up the first one.

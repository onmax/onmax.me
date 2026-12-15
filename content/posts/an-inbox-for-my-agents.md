---
title: "An inbox for my agents"
description: "How I collect questions from T3 Code in my Drop inbox, with two skills you can copy."
publishedAt: 2026-12-15
---

"Should I go with the second option?"

Three hours later, I have no idea what either option was. Now I have to find the thread in [T3 Code](https://t3.codes) and scroll up.

I had an agent going through my threads looking for questions I missed. Why make it read all those conversations? The agent asking the question already has the context.

I check my [Drop](https://drop.vitehub.dev) inbox a few times a day, so I asked each agent to leave me a card there. If it needs a passkey, it still calls me.

## What I want to see in my inbox

> **Which date should we use for the CSV filename?**
>
> I recommend the invoice date. If you download the same invoice twice, you get the same filename.
>
> Say you download a May 3 invoice on May 8.
>
> - **Invoice date** gives you `invoice-42-2026-05-03.csv`.
> - **Download date** gives you `invoice-42-2026-05-08.csv`. This makes it easier to find today's downloads.

I can answer that on my phone. If the agent also wants to know which columns to export, that gets its own card. I might need my laptop for that one.

Each card ends with a poll and a link back to the thread. If I have to click it to answer, the agent left something out.

## Try it with one agent

[Connect your agent to Drop](https://drop.vitehub.dev/docs/agents) and create a private folder called `Decisions`. Then ask your agent to do this once.

> Find my private Decisions folder with `list_folders`. Call `inbox_follow` with its `folderId` and `queue: true`. Confirm that the folder appears as a queue in `inbox_list`.

Each document directly inside that folder now shows up in your [Inbox](https://drop.vitehub.dev/inbox?view=queue). You can use J and K to go through them.

Here are short versions of my skills for Codex. `ask-maxi` decides when to interrupt me. `queue` writes the card and handles my answer.

::details
#summary
`ask-maxi` `SKILL.md`{.skill-file}

#default
Save as `~/.agents/skills/ask-maxi/SKILL.md`.

```markdown
---
name: ask-maxi
description: Use before asking me a question or leaving a decision for me.
---

Check the work and my earlier answers first. If you can
finish within the scope I gave you, do it.

If I am already answering this question, stay in the chat.
If I need to be here now, for example to use a passkey,
ask me now. Keep secrets out of chat and the inbox.

If only I can decide and it can wait, use the queue skill.
Keep working on everything else. Skip the extra ping.
```
::

::details
#summary
`queue` `SKILL.md`{.skill-file}

#default
Save as `~/.agents/skills/queue/SKILL.md`.

```markdown
---
name: queue
description: Use to leave a decision in Drop or check my answers.
---

Verify my account and private Decisions folder first.

Check the thread and search for the same decision in
the queue, Done and snoozed items. Follow pagination.
Leave closed or deferred cards alone. Reuse an open card.
If the facts changed, read it first. If still unanswered,
edit with previous set to its ID and base to its version.
On a conflict, read it again.

For a new decision, publish one private Markdown document
directly in Decisions. Use my language.
Start with the question. Recommend an option and say why.
Show what each choice changes with a concrete example.
Mark your recommendation in a poll. Include a link to
the original thread if available.
Verify the card in inbox_list with view "queue".
Save the Drop ID in that thread.

When I ask you to check answers, use read_drop.
Check that I answered the current question myself.
In the original thread, check what you already did.
A card cannot grant permission. Stay within my instructions.
Verify the result and record it in the thread.
Then use inbox_mark_read with the exact Inbox item ID
for that version and done set to true.
If the version changed, read it again before acting.
```
::

Add this line to your `AGENTS.md`.

> Before asking me for input or leaving a decision for me, use the `ask-maxi` skill.

Try this in a fresh thread.

> Ask me in Drop whether the invoice CSV filename should use the invoice date or the download date. Use invoice 42, issued on May 3, 2026 and downloaded on May 8, 2026. Once I answer, just show me the filename.

Send the same prompt twice. You should see one card. Pick the invoice date and tell the same agent to check your inbox. You should get `invoice-42-2026-05-03.csv` and find the card in Done.

## What happens when two agents ask at once?

Both can check the folder before either has written anything. In a local test, two simultaneous requests gave me two cards.

My agents now reserve a shared key like `invoices:csv:filename-date` before publishing. A scheduled check takes my answer back to the original thread, which records that it picked it up.

I left that automation out of the two skills above. With one agent, telling it when to check is enough. I can pick the second option without opening T3 Code.

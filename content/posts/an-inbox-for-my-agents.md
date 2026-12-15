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

[Drop](https://drop.vitehub.dev) already puts comments, mentions, direct messages and review notifications in my inbox. I can reply there or jump to the exact paragraph someone commented on.

I can also follow a private folder as a queue. Every drop directly inside it becomes a card. I filter my inbox to that folder, open the first card and use `J` and `K` to move to the next or previous card.

Here's one I'd want an agent to ask me. I'm downloading the March sales report in April. What am I going to search for six months from now?

- `sales-march.csv` if I remember which month the report covers.
- `sales-april.csv` if I remember when I downloaded it.

The agent can check how we name other reports. If this is our first one, both names work. Only I know that I file them by sales month.

![Clicking two poll options and dictating a reply in Drop Inbox, then seeing the completed tasks leave the queue](/posts/queue-inbox.mp4){width=1360 height=850 poster="/posts/queue-inbox.webp"}

*I choose `sales-march.csv`, hit `J` to compare two layouts, then dictate my own answer on the last card. The questions and dictation are simulated.*

As I answer each question, its card disappears from the list on the left. The agent picks up my answer later.

Reading a card on my phone leaves it pending. I can snooze it until tomorrow or move it to my `backlog` subfolder if I haven't picked a date. I can restore a card from Done, and a new version brings it back to my inbox.

## What I put in my inbox skill

I use [T3 Code](https://t3.codes), but Claude Code, Codex or any agent connected to Drop can do this. My `inbox` skill has one rule I keep coming back to. If I have to open the original thread to answer, the agent left something out.

One decision per card. Put both layouts side by side, tell me which one you'd ship and why. If another agent asks the same question, the same [decision key](https://drop.vitehub.dev/docs/agents#inbox) gets it the existing card.

I also have a private `input` folder for notes like “Try the export on mobile.” A second skill, `queue`, routes that work to an agent and brings back any decisions I need to make.

### Who waits for my answer?

> Watch Drop for my votes in Decisions.

That's all I type. In this example, Claude Code asks Drop for the [`watch` MCP prompt](https://drop.vitehub.dev/docs/agents#watch). Drop sends back instructions and a private URL. The URL already has the filters I asked for. A comment on another card won't wake the agent up.

![I ask Claude Code to watch Drop. The MCP prompt returns a filtered URL. Haiku listens and tells Claude Code when I vote. Claude Code checks the card and delegates the filename change to Codex.](/posts/inbox-watch.mp4){width=1344 height=1440 poster="/posts/inbox-watch.svg"}

I can use a cheap model like Haiku to listen. When I vote, Haiku tells the parent which card changed. The parent checks my answer and asks the agent working on the export to use `sales-march.csv`. Here that's Codex. You choose which model does each job.

My own `queue` skill uses a Bash script for the listening part, so waiting costs zero model calls. An hourly task catches missed replies and picks up notes from `input`.

## Set it up

Paste this into your agent.

```text
Read https://onmax.me/posts/an-inbox-for-my-agents and set up
the inbox skill and its activation rule for me. Run the filename
test twice and show me the one card in my inbox.
```

The copy below works on its own. You tell the agent when to check for answers. I use `queue` to automate that part.

### If you'd rather set it up by hand

[Connect your agent to Drop](https://drop.vitehub.dev/docs/agents) and create a private folder called `Decisions` if you don't have one yet. Ask the agent to find it with `list_folders`, call `inbox_follow` with its `folderId` and `queue` set to `true`, then confirm it appears in `inbox_list`.

Save the skill below in `~/.agents/skills/inbox/SKILL.md` for Codex or `~/.claude/skills/inbox/SKILL.md` for Claude Code.

::details
#summary
`inbox` `SKILL.md`{.skill-file}

#default
````markdown
---
name: inbox
description: Use to leave a decision in Drop or check my answers.
---

Confirm the connected Drop account. Use `list_folders` to verify my
private Decisions folder. Keep secrets out of cards.

Check the thread and project conventions first. If you can settle
the question yourself, do it. Otherwise look in `inbox_list`.
Check the queue, done and snoozed views. Follow `next` as `cursor`.
Leave finished or deferred cards alone.

Reuse an open card. If the facts changed, call `read_drop` first.
Only revise an unanswered card. Pass its ID as `previous` and the
version you read as `base`. Omit `decisionKey` on edits. On a
conflict, read again.

For each new decision, call `publish` with the Decisions folder ID
as `folder`, private sharing, inline `markdown` and a short
`changelog`. Use a stable `decisionKey` per project and question,
e.g. `analytics:sales-csv:filename-month`. If Drop returns `reused`,
read that card. Never send a second notification.

Use my language. Ask one question, recommend an option and show what
each choice changes using the same example. Link the original thread.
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

Add this line to `AGENTS.md` for Codex or `CLAUDE.md` for Claude Code.

> When you need a decision from me that can wait, or when I ask you to check my Drop inbox, use the `inbox` skill.

### Try it

In a fresh thread, send this twice before answering.

> Ask me in Drop which filename to use for the March sales report downloaded in April. Show me how I would find it by report month or download month. Offer sales-march.csv and sales-april.csv. Use the decision key analytics:sales-csv:filename-month. Once I answer, just show me the filename.

You should see one card. Pick `sales-march.csv`, then tell the agent to check your inbox. It should reply with `sales-march.csv` and you should find the card in Done.

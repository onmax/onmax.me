---
title: "An inbox for my agents"
description: "How I answer questions from Claude Code, Codex and other agents in Drop Inbox, with a video and a Queue skill you can copy."
publishedAt: 2026-12-15
---

I had an agent whose job was to go through my other agents' conversations and figure out which ones were waiting for me.

It took me a while to realize how silly that was. The agent asking the question already knows what it needs. And even when the other agent found the right thread, I still had to scroll up to figure out what “the second option” was. Answering took ten seconds.

So now I ask each agent to put the question and both options in my [Drop Inbox](https://drop.vitehub.dev/inbox). I go through them a few times a day. I make better decisions when I sit down to answer a bunch of them together. In between, I can get back to work.

## Going through my inbox

[Drop](https://drop.vitehub.dev) already puts comments, @mentions, direct messages and review notifications in my inbox. I can reply there or jump to the exact paragraph someone commented on.

I can also follow a private folder as a queue. Every drop directly inside it becomes a card. I filter my inbox to that folder, open the first card and use `J` and `K` to move to the next or previous card.

Say I download the March sales report in April. Should the file be called **sales-march.csv** or **sales-april.csv**? I'd pick March. If I download the report again next month, I want the same filename.

Here's what that looks like in Drop.

![Clicking two poll options and dictating a reply in Drop Inbox, then seeing the completed tasks leave the queue](/posts/queue-inbox.mp4){width=1360 height=850 poster="/posts/queue-inbox.webp"}

I click `sales-march.csv`, then hit `J` to see the two layouts. I click “Next to the date range” and hit `J` again. I don't like either label on the last card, so I dictate “Use Download CSV. Save the settings automatically.”

Watch the list on the left. I've answered all three questions and the cards are still there. I can get back to work. Each card disappears once the agent has made the change, checked it and marked it as Done.

I made up the questions for the demo. The clock skips ahead two minutes, and the dictation simulates my shortcut, which sends the reply when I stop talking.

I can open a card on my phone, read it and leave it pending. If I want it back tomorrow, I snooze it. If I want to put it aside indefinitely, I move it into a subfolder. In Done I can see who finished a card and restore it. Publishing a new version brings it back to the inbox.

## What I put in my Queue skill

I use [T3 Code](https://t3.codes), but Drop doesn't need a special integration with it. Claude Code, Codex or any agent connected to Drop can write the same card.

The part I keep tweaking is a local skill called `queue`. My favorite rule is that if I have to open the original thread to answer, the agent left something out.

For the report above I'd want three separate cards. I can settle the filename from my phone while I'm still thinking about the layout. Each card gets one question, the agent's recommendation, enough context to disagree with it and a link back to the thread. For a layout decision, that means putting both screenshots right there.

If two agents ask about the filename, I want **one** card. They use the same `decisionKey`, like `analytics:sales-csv:filename-month`, and [Drop reuses the card](https://drop.vitehub.dev/docs/agents#inbox). If the facts change, the agent can update the unanswered card in place.

I use the same skill in the other direction too. I have a private subfolder called `input` where I can dump a note like “Try the export on mobile and send me a couple of layouts if the button doesn't fit.” The agent can try the export straight away. I only get a card if there's a layout to pick.

### How my answer gets back to the agent

I don't want to pay an agent to keep asking whether I've answered yet.

When an agent publishes a drop, it gets a private [watch URL](https://drop.vitehub.dev/docs/agents#watch). You can also use Drop's `watch` prompt to listen to a whole folder. I use one watch for the whole queue.

I start the watch before reading the folder so I don't miss an answer that comes in while I'm going through it. A tiny script adds `&wait=25` to the URL. Drop holds the request open for up to 25 seconds and responds as soon as there's activity. The script follows the `Next` URL to pick up where it left off. No model calls while it waits.

When I answer, the script wakes an agent that sends the answer back to the thread that asked. That thread checks the answer is still current, does the work I've authorized, verifies it and marks that version of the card as Done.

The URL expires after two hours. I run an hourly check. It picks up missed answers, checks `input` and starts a fresh watch. The two paths share a record of who's handling each answer so they don't do the work twice.

## Set it up

Paste this into your agent.

```text
Read https://onmax.me/posts/an-inbox-for-my-agents and set up
the short Queue skill for me. Check which Drop account is connected.
Create or reuse a private Decisions folder and follow it as a queue.
Install the skill and its activation rule for this agent. Preserve
my existing skills and instructions. Run the filename test twice
and show me the one card in my inbox.
```

This version waits for you to tell the agent to check for answers. My listener, hourly check and `input` rules are personal additions.

### If you'd rather set it up by hand

[Connect your agent to Drop](https://drop.vitehub.dev/docs/agents) and create a private folder called `Decisions`. Ask the agent to find it with `list_folders`, call `inbox_follow` with its `folderId` and `queue` set to `true`, then confirm it appears in `inbox_list`.

Save the skill below in `~/.agents/skills/queue/SKILL.md` for Codex or `~/.claude/skills/queue/SKILL.md` for Claude Code.

::details
#summary
`queue` `SKILL.md`{.skill-file}

#default
````markdown
---
name: queue
description: Use to leave a decision in Drop or check my answers.
---

Confirm the connected Drop account. Use `list_folders` to verify my
private Decisions folder. Keep secrets out of cards.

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
e.g. `analytics:sales-csv:filename-month`. If Drop returns `reused`,
read that card. Never send a second notification.

Use my language. Ask one question, recommend an option and show what
each choice changes. Include the original thread link if available.
End with a poll with a stable ID and 2 to 6 choices.

```markdown
::poll{#filename-month}
Which filename should we use?

- [ ] sales-march.csv {recommended}
- [ ] sales-april.csv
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

Add this line to `AGENTS.md` for Codex or `CLAUDE.md` for Claude Code.

> When you need a decision from me that can wait, or when I ask you to check my Drop inbox, use the `queue` skill.

### Try it

In a fresh thread, send this twice before answering.

> Ask me in Drop which filename to use for the March sales report downloaded in April. Offer sales-march.csv and sales-april.csv. Use the decision key analytics:sales-csv:filename-month. Once I answer, just show me the filename.

You should see one card. Pick `sales-march.csv`, then tell the agent to check your inbox. It should reply with `sales-march.csv` and you should find the card in Done.

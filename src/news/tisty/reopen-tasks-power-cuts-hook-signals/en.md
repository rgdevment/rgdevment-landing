---
title: "Power cut mid-task? Your agent carries on — Tisty 1.58"
description: "The power goes out mid-task and your agent picks up as if nothing happened. When finished work turns out broken, it asks to reopen it. Free and local."
release: "1.58.0"
cover: ./diary.webp
shows: "The Diary in Tisty, open on November 2026: short daily entries with the tasks closed each day, and the months of the year in the sidebar"
---

It is late, and your agent is halfway through the week. It has closed two tasks, left a note on a third and is writing the next step of a fourth. You get up to make tea.

The kitchen light blinks. The fridge goes quiet, then hums again. Two seconds, no more. Back at the desk, the screen is black and the computer is booting.

You know this part. The error you have to read twice, the session you have to rebuild, the ten minutes of where were we.

You open your agent and type: carry on. And it does. Same task, same step, as if nothing had happened. One line tells you, once, that Tisty set aside a change the cut left half written. That is all.

That two-second storm is the heart of Tisty 1.58: a version about what happens after something goes wrong.

**In short**

- **A power cut no longer takes your agent down.** The half-written change is set aside and work carries on.
- **A closed task can come back, if you say so.** Your agent asks with its reason, and you answer with one button.
- **A hook proposal tells you what it adds.** Network, a download that runs, credentials or a secret, named before you approve.

New here? Tisty is one place for your tasks, notes and documents, for you and for the AI agent you work with. [Start on the home page](/).

## Keep working after a power cut

Tisty writes each change as one more line at the end of a log on your computer. If the computer or Tisty stops while that line is being written, it can be left cut in half.

Before this version, that half line could leave your agent without Tisty right when you needed it back. Now Tisty moves it aside before reading anything, everything else reads as before, and your agent keeps working.

You hear about it once: the window tells you, or the agent that calls next does. No alarm that comes back every morning.

That half line can hold words of the change, such as a task title, so it is treated as yours. It stays on this computer, never goes into a backup or a sync, and Tisty deletes it 30 days after the last one was set aside. The [privacy guide](/docs/privacy/#what-is-stored) says exactly where it sits.

> I would rather you never notice this part of the release. If you do, it will be on the night it saves you ten minutes and a bad mood.

## Ask to reopen a task that closed too soon

Jaime closed "Move the newsletter to the new server" on Tuesday. The agent had said it was done, the tests had passed, and Jaime confirmed it. On Thursday morning, the first scheduled send never went out.

Until now the agent could only open a new task and leave the story of the first one behind in the archive. Now it can ask Jaime to reopen the same one, and say why.

The task stays closed while it waits. It comes back to its list under **To confirm**, with the reason and two answers: **Reopen** or **Leave closed**. It is the same gesture you already use to confirm a finish, so there is nothing new to learn.

> [!NOTE]
> Reopening is still yours. The agent asks, you decide, and the task history keeps both the ask and your answer. Other work, even similar work, is still a new task.

If Jaime reopens it, the agent adds the missing steps and says it done again, with everything from Tuesday still in view. If Jaime leaves it closed, it stays in the archive and nothing else changes. The [guide to what an agent may do](/docs/mcp-permissions/#asking-to-reopen-a-closed-task) lists the few cases where it cannot ask.

It works beyond code too. Say your agent booked the vet for Rina and closed the task, then finds the clinic cancelled: it can ask you to reopen that same task instead of starting from zero.

## See what a hook proposal adds before you approve it

Hooks are the small scripts you approve once and that run around your agents, such as a check before they write a file. Your agent can propose a change to one, and that proposal waits on the hook card for your yes.

Picture a proposal that looks like a two-line tidy-up, where one of those lines reaches out to the internet. Now the card compares it with the script you already run and names what it adds: it talks to the network, it downloads something and runs it, it reads where credentials are kept, or it seems to hold a secret.

When it adds nothing, it says nothing. That is not a promise of safety, only one less thing to read line by line. The [hooks guide](/docs/hooks-and-skills/#how-it-has-run) explains each signal and how it weighs on a hook rating.

And when you take out a hook you brought in from an agent, Tisty asks whether to put back the entry it replaced. The No answer now says what it does, **No, leave it without this script**, instead of leaving you to guess.

If you missed how hooks and the To confirm list started, the [1.51 story](/news/your-agent-works-you-decide/) tells it from the beginning.

## Fewer stumbles for your agent

Most of the rest happens where your agent talks to Tisty. You will not see it, but you will feel it in sessions that run smoother.

Your agent no longer opens a second task for the same source because one copy of the link had a trailing slash, other capitals or an anchor: it finds the task that already exists. When two sessions share a task, only the one leading it ticks steps and says it done, and the others leave notes on their step, so the record tells one story.

When Tisty says no to a call, it no longer echoes a long text back whole, or says you wrote what another session did. A task with the same step listed twice ticks the copy still open. Notes are read up to 4,000 characters, and the cap of 500 documents is gone.

Two small things for you: damage in the history is described in plain words, without a folder path, and the welcome line in Settings now names what it asks again: language, where your copies go, your alias and your agents.

## Try it

Storms will keep coming, and agents will keep closing things a little too soon. Tisty 1.58 does not stop either. It makes the minute after them calmer, so a power cut or a premature "done" costs you a line to read instead of an evening.

Tisty is free and will stay free, under the AGPL-3.0 licence. It runs on Windows and macOS, needs no account, keeps your work in Markdown on your computer and updates itself if you let it. New users get a short welcome guide. [Download it here](/#install).

What was the last thing that broke at the worst possible moment? Tell me, and it might shape the next version.

---
title: "Tisty 1.52: more agents, and a file you drop becomes a task"
description: "Tisty's skills reach 17 AI agents, each agent shows what it has in one row, your rules and skills go where you choose, and a file you drop becomes a task."
release: "1.52.0"
---

The other day you started in Claude Code, went on in Codex and finished in Qwen Code. Each one knew every detail of its own corner, and none knew what the others had done. You explained the project three times.

Then you wanted to know which of them had your rules and which ran Tisty's hooks. The answer was spread over a dozen hidden folders, and only you could look.

And meanwhile the vet's invoice was still in Downloads, waiting for you to remember why you kept it.

**Tisty was made for that:**

- Seventeen agents read Tisty's skills now, and three phrases are enough to ask for them.
- Each agent has one row that says what it has.
- A rule or a skill written once reaches all your agents, or only where you choose.
- A file you drop on Tisty becomes a task, with the file attached.
- It all stays on your computer, in Markdown, with no account, and what cannot leave your company does not.

I started building Tisty to solve a problem of my own, and little by little I saw it was not only mine. This is what I wanted to tell you.

## Your agent, whichever it is

Lucas writes code with Windsurf at work and with OpenCode at home. Until now only some agents knew how to work with Tisty, and Lucas had to tell the others every time.

Tisty's skills now reach seventeen agents. Joining Claude Code, Cursor, Codex, GitHub Copilot, Gemini CLI and DeepSeek Harness are OpenCode, Kilo Code, Factory Droid, Amp, Qwen Code, Roo Code, Windsurf, Devin Desktop, Kiro, Cline and Antigravity. Kimi Code CLI and Mistral Vibe connect in one click from Settings › Agents. OpenClaw and Crush keep their settings their own way, so their row shows you what to add.

Tisty's hooks reach four more: Qwen Code, Factory Droid, Devin Desktop and OpenCode start each session with their open tasks, and Tisty reminds them to note down how far they got. Qwen Code, Factory Droid and Devin Desktop also run the hooks you make yourself, and Tisty leaves alone the ones Factory Droid already had.

## Three phrases, and the work stays in the task

Marisol has a new piece of work: moving the shop's newsletter to another provider. Marisol tells the agent «Plan this». The work starts as one task with its steps, linked to the documents it needs, instead of a list in the chat that is gone tomorrow.

The next morning Marisol asks «Where were we?». The agent reads what is pending, what is late and what closed, and goes back to the task it was on. It only reads: nothing changes until Marisol says so.

At six Marisol has to go: «Leave this ready for the next agent». The agent notes on the task where things stand, so briefly that the next one knows what comes next without reading it all. If that next one is another agent, Marisol names the task by its title, and it carries on from there.

The skills Tisty left in your agents before go away by themselves when the new ones arrive, with a backup, unless you changed them. The request that tidies what you keep is now called tidy; its old name, consolidate, still works in this version.

## One row per agent, the whole at a glance

Jaime uses four agents and never knew for sure which one had what. In Settings › Agents, each agent now has a single row that says what it has from Tisty and when its hooks last ran. If one is missing something, it shows there, not three menus down.

The first time, the welcome asks once whether you use agents, and before turning anything on it shows you every file it would write. And two agents no longer get Tisty twice:

- **Claude Code with the plugin.** When Tisty's plugin already connects Claude Code, Tisty adds no second connection, and if one was left from before it offers to remove it.
- **Gemini CLI with the extension.** With Tisty's extension installed, Tisty no longer writes its own hooks there, so none run twice. Turn the extension off for your home folder and Tisty writes them again.

## Your rules and skills, where you choose

Yisset wrote a skill for reviewing contracts, and only Claude Code needs it. Now Yisset makes it from Agents and chooses who it is for: all your agents, only Claude Code, or only the folder several agents share. Before creating it, Tisty shows every folder it will write. The sidebar and the skill's card say who it is for and which agents read it.

A rule for all your agents travels too: «Answer in Spanish» reaches every agent that reads its rules from a folder once Yisset applies it on this computer. For Codex, DeepSeek Harness and Copilot, one button also copies it into their own rule file, after showing what it adds; for Cursor it goes to the clipboard, ready to paste.

And a skill in the folder several agents share comes into Agents only once: what Yisset changes in it counts for every agent that reads it.

## Drop a file, get a task

Mario gets the vet's invoice for Rina as a PDF. Before, it went to Downloads and stayed there. Now Mario drops it on the bar where tasks are added and presses Enter: a task, with the invoice attached. Mario typed nothing, so the file's name is its title, and Mario can rename it later.

A file you paste on a task's page is attached too, just as on a document. Several files pasted at once are read and kept one at a time, so Tisty uses less memory. It works the same with an agent or on your own.

## Also in this version

- **One question a turn.** After your agent pushes its changes, Tisty asks it only once per turn whether that finished a step or the task, however many times it pushes.
- **A window that keeps answering.** While an agent writes many documents at once, Tisty stays responsive.
- **Cleaner previews.** A card's preview skips a document's properties and never stops in the middle of an image.

## Try it

Tisty is free and will stay free, under the AGPL-3.0 licence, for Windows and macOS, and it updates itself. If you already use it, open Settings › Agents and look at your agents' rows. If you are new, the welcome guide starts with you and your agent.

Thank you to everyone who tells me which agent they use and where Tisty does not reach yet. Keep telling me.

---
title: "Pick the browser by part of the URL — tabear 2.16"
description: "Two companies on one site, two browsers: rules can now look at how a link starts, ends or what it contains, and Store browsers show up on their own."
release: "2.16.0"
cover: ./rules.webp
shows: "tabear rules screen with rules for Teams, Slack and several sites, each sent to its own browser and profile, beside the line Set it once, never choose twice"
---

You work with two companies, and both keep their code on GitHub. Links to github.com/acme-corp belong in your work browser. Links to github.com/contoso belong in Firefox, where that client's account is signed in. To tabear, until today, both were the same thing: github.com.

So the picker asked every time, and every so often you picked the wrong one. Someone described exactly this [on GitHub](https://github.com/rgdevment/LinkUnbound/issues/178), and it was the push I needed for tabear 2.16.

**In short:**

- **Rules by part of the URL.** A rule can now look at how a link starts, how it ends or what it contains, so one part of a site gets its own browser.
- **Browsers from the Microsoft Store show up on their own,** with their icon and their private window.
- **One list of browsers,** in the order the picker shows them, and one you added yourself can go first.

New here? tabear is a small, free browser picker for Windows and macOS that asks where each link should open, or follows your rules so it doesn't have to ask. [Here is how it works](/).

## Send one part of a site to its own browser

Until now a rule could cover an exact address, a subdomain, a whole site or the app a link came from. That was enough for most links, but not for the ones that share a site and differ only after the first slash.

The new **The URL starts with** fixes that. Give it the start of the address, github.com/acme-corp, choose your work browser, and every link under that organization goes there. The rest of github.com keeps following whatever rule it had before, or the picker if it had none.

It compares whole folders, not letters. A rule for /enterprise1 takes /enterprise1/website and /enterprise1/issues/9, but never /enterprise10, which belongs to somebody else. I was careful there, because a rule that quietly catches the wrong company is worse than no rule at all.

## Rules for how a link ends, or what it contains

Two more kinds came with it, because the same question kept showing up in other shapes.

**The URL ends with** looks at the end of the address. Say every PDF should open in the browser where you read and annotate: a rule for .pdf catches report.pdf, and also REPORT.PDF?download=1, because case and the bits after a question mark do not count.

**The URL contains** looks for a piece anywhere in the address. It is the broadest of the three, so it is handy for a word that shows up across several sites, like the name of a project or a client.

There are no regular expressions. Three plain choices cover what people asked for, and you can read any of these rules at a glance and know what it does.

> [!NOTE]
> Moving to 2.16 is safe: the rules you already have load exactly as before. Going back is the catch. If you save one of these new rules and then return to 2.15, that version cannot read your rules file and says so instead of showing your rules, so once you start using them, stay on 2.16.

## When two rules match, the more precise one wins

With more kinds of rules, two of them will sometimes match the same link. tabear settles it the way you would by hand: the rule that says more about the link wins.

- A rule tied to an app, like everything from Teams, still beats every address rule.
- Then an exact URL, then the three new kinds, then a subdomain, then a whole site or a file type.
- Between two of the new kinds, the longer piece wins, because it describes the link more closely. On a tie, starts with beats ends with, and ends with beats contains.

So with a site rule for github.com and a starts-with rule for github.com/acme-corp, a link to an acme-corp pull request goes to your work browser, and a link to any other repository follows the site rule. The [rules guide](/docs/rules/) walks through the order with examples.

## Teach it from the picker, one click

You do not have to open Settings for any of this. When the picker asks about a link, **Remember this choice** now has more options under **More**: it offers to remember what starts with that link's first folder, what ends with its file extension, or what contains that folder's name.

Options that make no sense for a link stay greyed out. And the picker never suggests a rule broad enough to catch half the web, such as every link ending in .html.

## Browsers from the Microsoft Store show up on their own

If you installed Firefox from the Microsoft Store, tabear used to miss it. Getting it into the picker meant digging up a long path inside a hidden Windows folder, adding it by hand and then choosing its icon yourself. Someone [asked about it](https://github.com/rgdevment/LinkUnbound/issues/176), and fair enough: nobody should have to know that folder exists.

Now browsers installed from the Store appear among the detected ones, with their own icon and their private window. If you had already added one by hand, it does not show up twice: tabear recognises it and keeps your entry.

![tabear settings, Browsers page, listing the installed browsers Google Chrome, Mozilla Firefox and Vivaldi with their profiles and private windows, above the form to add a browser by hand](./browsers.webp "Settings › Browsers: every installed browser detected, with its profiles and private window")

## One list of browsers, in the order the picker shows them

The same question had a second half. Settings used to split browsers into the ones tabear found and the ones you added, so a browser of yours could never go above the detected ones.

Now there is a single list, **In the picker, in this order**, and what you see there is exactly what the picker shows. The ones you added say so, and you can move any of them to the top with the arrows or by dragging, so your favourite takes the first place and key 1. More on browsers and profiles is in the [browsers guide](/docs/browsers-and-profiles/).

## Small things you will notice today

On a Mac, the Dock and Finder now show tabear's new icon too, the one that arrived with [the new name in 2.15](/changelog/#v2.15.0). Same app, same rules, and now the same face everywhere.

## Get tabear 2.16

tabear is free and open source under the GPL-3.0 licence, for Windows and macOS, with no account, no ads and no telemetry. Your rules live in a small file on your own computer.

If you already use it, the picker will show a strip saying the new version is ready: press **Update** and it restarts on its own a moment later. Copies from the Microsoft Store update through the Store. If you are new, [install it here](/#install) and send a link its way.

Is there a link that still opens in the wrong place for you? Tell me on GitHub. The best parts of this release started exactly like that.

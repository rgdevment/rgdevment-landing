import { type Comparison, type Words, no, part, yes } from "./marks";

const RIVALS = [
  { name: "Tisty", url: "https://github.com/rgment-dev/Tisty" },
  { name: "Notion", url: "https://www.notion.com" },
  { name: "Craft", url: "https://www.craft.do" },
  { name: "Todoist", url: "https://www.todoist.com" },
  { name: "Logseq", url: "https://github.com/logseq/logseq" },
  { name: "Obsidian", url: "https://obsidian.md" },
  { name: "Joplin", url: "https://joplinapp.org" },
];

const MEMORY_RIVALS = [
  { name: "Tisty", url: "https://github.com/rgment-dev/Tisty" },
  { name: "Basic Memory", url: "https://github.com/basicmachines-co/basic-memory" },
  { name: "claude-mem", url: "https://github.com/thedotmack/claude-mem" },
  { name: "ai-memory", url: "https://github.com/akitaonrails/ai-memory" },
  { name: "Beads", url: "https://github.com/gastownhall/beads" },
  { name: "Backlog.md", url: "https://github.com/MrLesk/Backlog.md" },
];

const SOURCES: [string, string[]][] = [
  [
    "Notion",
    [
      "https://www.notion.com/help/search",
      "https://www.notion.com/security",
      "https://www.notion.com/help/use-pages-offline",
      "https://www.notion.com/trust/privacy-policy",
      "https://www.notion.com/help/sharing-and-permissions",
      "https://www.notion.com/releases/2021-12-23",
      "https://www.notion.com/product/ai/use-cases/translate-your-content",
      "https://developers.notion.com/guides/mcp/get-started-with-mcp",
      "https://www.notion.com/pricing",
      "https://www.notion.com/desktop",
      "https://www.notion.com/mobile",
    ],
  ],
  [
    "Craft",
    [
      "https://support.craft.do/en/plan-and-do/tasks/completing-and-editing-tasks",
      "https://support.craft.do/en/organize-and-find/search",
      "https://support.craft.do/en/account-and-subscription/data-and-security/data-storage",
      "https://support.craft.do/en/account-and-subscription/storage-and-recovery/external-locations",
      "https://support.craft.do/en/account-and-subscription/data-and-security/encryption",
      "https://support.craft.do/en/integrate/mcp",
      "https://support.craft.do/en/share-and-publish/publish",
      "https://support.craft.do/en/write-and-edit/mermaid-diagrams",
      "https://www.craft.do/privacy",
      "https://www.craft.do/pricing",
      "https://support.craft.do/en/introduction/platforms",
    ],
  ],
  [
    "Todoist",
    [
      "https://www.todoist.com/help/todoist/features/view-completed-tasks-in-todoist-J19h2s",
      "https://www.todoist.com/help/todoist/features/introduction-to-search-fAfiDSAp",
      "https://www.todoist.com/security",
      "https://www.todoist.com/help/account-and-billing/account/set-up-your-todoist-account-N6PSTd4CH",
      "https://www.todoist.com/privacy",
      "https://github.com/todoist/todoist-mcp",
      "https://www.todoist.com/help/todoist/features/collaborate-with-friends-or-family-in-todoist-tzkGUy",
      "https://www.todoist.com/pricing",
      "https://www.todoist.com/downloads",
    ],
  ],
  [
    "Logseq",
    [
      "https://github.com/logseq/docs/blob/master/db-version.md",
      "https://github.com/logseq/docs/blob/master/db-version-changes.md",
      "https://github.com/logseq/logseq",
      "https://github.com/logseq/og",
      "https://blog.logseq.com/privacy-policy/",
      "https://blog.logseq.com/how-to-setup-and-use-logseq-sync/",
      "https://discuss.logseq.com/t/how-to-sync-your-logseq-graph-across-devices/8462",
      "https://github.com/logseq/logseq/releases",
    ],
  ],
  [
    "Obsidian",
    [
      "https://obsidian.md/help/plugins/search",
      "https://obsidian.md/help/sync-notes",
      "https://obsidian.md/pricing",
      "https://obsidian.md/privacy",
      "https://obsidian.md/help/sync/security",
      "https://obsidian.md/help/cli",
      "https://obsidian.md/help/publish/security",
      "https://obsidian.md/help/plugins/canvas",
      "https://obsidian.md/help/advanced-syntax",
      "https://obsidian.md/license",
      "https://obsidian.md/download",
    ],
  ],
  [
    "Joplin",
    [
      "https://joplinapp.org/help/apps/to-dos/",
      "https://joplinapp.org/help/apps/search/",
      "https://joplinapp.org/help/faq/",
      "https://joplinapp.org/help/apps/sync/",
      "https://joplinapp.org/help/apps/sync/e2ee/",
      "https://joplinapp.org/privacy/",
      "https://joplinapp.org/help/dev/spec/ai_mcp/",
      "https://joplinapp.org/news/20260831-release-3-7/",
      "https://joplinapp.org/news/20210513-095238/",
      "https://joplinapp.org/help/apps/whiteboard/",
      "https://joplinapp.org/help/apps/markdown/",
      "https://github.com/laurent22/joplin/blob/dev/LICENSE",
      "https://joplinapp.org/plans/",
      "https://joplinapp.org/download/",
    ],
  ],
  [
    "Basic Memory",
    [
      "https://github.com/basicmachines-co/basic-memory",
      "https://github.com/basicmachines-co/basic-memory/blob/main/LICENSE",
      "https://github.com/basicmachines-co/basic-memory/blob/main/docs/semantic-search.md",
      "https://github.com/basicmachines-co/basic-memory/blob/main/plugins/claude-code/README.md",
      "https://docs.basicmemory.com/reference/mcp-tools-reference",
      "https://docs.basicmemory.com/local/local-install",
      "https://basicmemory.com/pricing",
    ],
  ],
  [
    "claude-mem",
    [
      "https://github.com/thedotmack/claude-mem",
      "https://github.com/thedotmack/claude-mem/blob/main/LICENSE",
      "https://docs.claude-mem.ai/installation",
      "https://docs.claude-mem.ai/architecture/hooks",
      "https://docs.claude-mem.ai/architecture/database",
      "https://docs.claude-mem.ai/telemetry",
      "https://docs.claude-mem.ai/cloud-sync",
      "https://cmem.ai",
    ],
  ],
  [
    "ai-memory",
    [
      "https://github.com/akitaonrails/ai-memory/blob/v3.7.4/README.md",
      "https://github.com/akitaonrails/ai-memory/blob/v3.7.4/LICENSE",
      "https://github.com/akitaonrails/ai-memory/blob/v3.7.4/docs/usage.md",
      "https://github.com/akitaonrails/ai-memory/blob/v3.7.4/docs/programmatic-memory.md",
      "https://github.com/akitaonrails/ai-memory/blob/v3.7.4/docs/install.md",
      "https://github.com/akitaonrails/ai-memory/blob/v3.7.4/docs/support-matrix.md",
      "https://aimemory.sh",
    ],
  ],
  [
    "Beads",
    [
      "https://github.com/gastownhall/beads",
      "https://github.com/gastownhall/beads/blob/main/LICENSE",
      "https://github.com/gastownhall/beads/blob/main/docs/multi-agent/coordination.md",
      "https://github.com/gastownhall/beads/blob/main/docs/integrations/mcp-server.md",
      "https://github.com/gastownhall/beads/blob/main/docs/reference/faq.md",
      "https://github.com/gastownhall/beads/blob/main/docs/community-tools.md",
    ],
  ],
  [
    "Backlog.md",
    [
      "https://github.com/MrLesk/Backlog.md/blob/v2.0.6/README.md",
      "https://github.com/MrLesk/Backlog.md/blob/v2.0.6/CLI-INSTRUCTIONS.md",
      "https://github.com/MrLesk/Backlog.md/blob/v2.0.6/ADVANCED-CONFIG.md",
      "https://github.com/MrLesk/Backlog.md/blob/v2.0.6/LICENSE",
    ],
  ],
];

const EN: Words = {
  title: "Tisty vs Notion, Obsidian, Todoist: notes, tasks, AI memory",
  heading: "How Tisty differs from Notion, Craft, Todoist, Logseq, Obsidian and Joplin",
  short: "How Tisty differs",
  meta: "Local notes, tasks and AI agent memory vs Notion, Obsidian, Todoist, Logseq, Joplin, Basic Memory, claude-mem, ai-memory, Beads and Backlog.md, with sources.",
  lede: "A finished task is kept, not ticked off. Tisty keeps tasks and documents in one store and one search on your own disk, and a finished task goes to the archive whole, with everything it gathered. Private and secure from the start: no account, no ads, and what leaves your disk can go end-to-end encrypted. And it is the working memory you share with your AI agent, over a local MCP server: you see the whole, your agent every detail. Here is what it does that the apps you may already know do not, and where they are stronger.",
  only: "{only} of these {total} only Tisty does in full",
  checked: "Checked on 8 November 2026 against each project's own pages, listed at the foot; Obsidian's price, checked on 23 December 2026, and Tisty as of 1.60.0, checked on 24 December 2026. A no means its own pages do not offer it. These change, so go and look.",
  marks: { yes: "Yes", part: "Partly", no: "No", soon: "Soon" },
  rows: [
    {
      label: "A finished task kept whole",
      cells: [
        yes("To the archive with its page, steps, parts, journal and files, and search finds it"),
        part("Marked done in place"),
        part("To the Logbook, out of search"),
        part("Hidden; search finds it"),
        part("Marked done in place"),
        part("A ticked box in its note"),
        part("Hidden in its notebook"),
      ],
    },
    {
      label: "One document in several languages",
      cells: [yes("One switch, and Translate into… writes the copy"), no("AI translates a copy"), no(), no(), no(), no(), no()],
    },
    {
      label: "Share a document by an encrypted link that expires on its own",
      cells: [
        yes("With Folio by Tisty: no accounts, private, gone after up to 15 days without use"),
        part("Links can expire; not end-to-end encrypted"),
        part("Links can expire; not end-to-end encrypted"),
        no(),
        no(),
        no(),
        no("Shared notes are not encrypted"),
      ],
    },
    {
      label: "Diagrams drawn by hand, saved as Mermaid text",
      cells: [
        yes("Mind maps, database schemas, freeform and class diagrams"),
        part("Mermaid as code"),
        part("Mermaid as code"),
        no(),
        no("Mermaid only with a plugin"),
        part("Mermaid as code; Canvas saves JSON"),
        part("Mermaid as code; the whiteboard saves JSON"),
      ],
    },
    {
      label: "An agent (MCP) on your machine that cannot delete",
      cells: [
        yes("Built in, with no network; it never closes or deletes a task, or deletes a document"),
        part("Hosted by Notion"),
        part("Hosted by Craft"),
        part("Hosted by Todoist"),
        part("Local in the DB beta"),
        no("No official server"),
        part("Local; it can move notes to the trash"),
      ],
    },
    {
      label: "Free, with no paid tier",
      own: "pricing",
      cells: [yes(), no("Paid plans"), no("Paid plans"), no("Paid plans"), no("Sync is paid"), no("Sync and Publish are paid"), no("Joplin Cloud is paid")],
    },
    {
      label: "Tasks and documents in one search",
      cells: [yes("The archive included"), yes(), part("Not the Inbox tasks"), part("Tasks only"), yes(), yes(), yes()],
    },
    {
      label: "Sync through your own cloud, with no server of theirs",
      cells: [
        yes("Google Drive, OneDrive or WebDAV, end-to-end encrypted if you want, or any folder"),
        no(),
        part("A folder on macOS, not advised across devices"),
        no(),
        part("Any synced folder, in the file-based app"),
        yes("Any synced folder"),
        yes("OneDrive, Dropbox, WebDAV or S3"),
      ],
    },
    {
      label: "End-to-end encryption with a key only you hold",
      cells: [yes("Optional, with a 24-word phrase"), no(), no(), no(), part("With paid Sync"), part("With paid Sync"), yes()],
    },
    {
      label: "Your data as files you read without the app",
      cells: [
        yes("Markdown and a log you can read"),
        no(),
        no(),
        no(),
        part("Markdown in the file-based app; a database in DB"),
        yes("Markdown"),
        no("A database; Markdown on export"),
      ],
    },
    {
      label: "No account",
      cells: [yes(), no(), no(), no(), yes("Only Sync and Publish ask for one"), yes("Only Sync and Publish ask for one"), yes()],
    },
    {
      label: "No telemetry",
      cells: [
        yes("It only checks for a new version, saying which one you run"),
        no(),
        no(),
        no("Google Analytics among others"),
        no("Usage data, which can be turned off"),
        yes(),
        yes("Nothing without your consent"),
      ],
    },
    {
      label: "Open source",
      cells: [yes("AGPL-3.0-only"), no(), no(), no(), yes("AGPL-3.0"), no(), yes("AGPL-3.0")],
    },
    {
      label: "Phone apps",
      cells: [no(), yes(), yes(), yes(), yes(), yes(), yes()],
    },
    {
      label: "Linux",
      cells: [no(), no(), no(), yes(), yes(), yes(), yes()],
    },
  ],
  memory: {
    title: "Memory for your agent: Basic Memory, claude-mem, ai-memory, Beads and Backlog.md",
    lede: "Look for memory for your AI agent and these are the tools you find. Each answers a different need: Basic Memory is a Markdown knowledge base your agent writes, claude-mem records each session on its own, ai-memory is a server you run where one agent hands its work to the next, and Beads and Backlog.md track tasks inside a code repository. Tisty is the desktop app where you and your agent keep tasks and documents together.",
    checked: "Checked on 10 December 2026 against each project's own pages, listed at the foot; ai-memory as of its 3.7.4 release, Backlog.md as of 2.0.6, checked on 23 December 2026, and Tisty as of 1.60.0, checked on 24 December 2026. A no means its own pages do not offer it.",
    rows: [
      {
        label: "On your machine, with no account",
        cells: [
          yes(),
          yes("Cloud, which is optional, needs one"),
          part("Stored on your machine; a model you choose, through your plan or a key, condenses each session"), yes("A server you run, on this machine or another"),
          yes(),
          yes(),
        ],
      },
      {
        label: "Serves your agent over MCP",
        cells: [yes("Built in, with no network"), yes(), yes("Search tools; it captures through hooks"), yes("Plus hooks, in more than twenty agents"), yes("With beads-mcp; its bd command comes first"), no("Removed in 2.0; agents use its command line")],
      },
      {
        label: "Searches by meaning, not only by words",
        cells: [no("By words and a word list, never by a model"), yes("Local embeddings, on by default"), yes("Chroma, beside keyword search"), part("Vectors are optional; by default it searches words, entities and links"), no("Text search"), no("Fuzzy search")],
      },
      {
        label: "Writes down what the agent did, on its own",
        cells: [
          part("Hooks bring it its open tasks and hand the turn back once if it noted nothing; the agent writes"),
          part("Its Claude Code plugin saves a checkpoint before compaction"),
          yes("Hooks capture each tool call; a model condenses them"), yes("Hooks capture prompts and tool calls, with no model by default"),
          no("Its hooks bring context; the agent files issues"),
          no("It logs status changes and ticked boxes, not who made them; the agent writes the rest"),
        ],
      },
      {
        label: "Several agents claim work without taking the same task",
        cells: [part("One session leads each task; taking it over is announced, and the others note on their step"), no(), no(), part("A handoff from one agent to the next is claimed exactly once"), yes("An atomic claim with a lease: the first one wins"), part("It stops and asks to confirm before one takes over an assigned task")],
      },
      {
        label: "Tasks and documents in one place",
        cells: [yes("One store and one search, the archive included"), part("Notes; a task is a note with a schema"), no("Observations and session summaries"), part("Wiki pages and handoffs; no task list"), part("Issues with notes, and project memories"), yes("Tasks, docs and decisions")],
      },
      {
        label: "A finished task kept whole",
        cells: [
          yes("To the archive with its steps, journal and files, and search finds it"),
          part("A task is a note, and stays one"),
          no("It keeps observations, not tasks"), no("Session pages and handoffs, not tasks"),
          part("Closed in place; old ones can be summarised, or deleted by bd gc"),
          part("Stays in Git; archived, it is read-only"),
        ],
      },
      {
        label: "The agent never deletes your work",
        cells: [
          yes("It never closes or deletes a task, or deletes a document"),
          no("It can delete notes; a read-only mode turns off all writing"),
          no("Its pages make no such promise"), no("It can delete a page; git keeps a checkpoint to bring it back"),
          no("bd gc deletes issues closed 90 days ago or more"),
          no("It can delete a task once archived"),
        ],
      },
      {
        label: "Your memory as files you read without the tool",
        cells: [yes("Markdown and a log you can read"), yes("Markdown, with a SQLite index"), no("SQLite and Chroma"), yes("Markdown in a git-backed wiki; the index rebuilds from it"), part("A Dolt database, exported to JSONL"), yes("Markdown")],
      },
      {
        label: "Kept in the repository, next to the code",
        cells: [
          no("Outside it on purpose: one memory across projects, branches and machines"),
          part("Any folder, ~/basic-memory by default"),
          no("In your home folder"), no("In the server's data folder, one wiki per project"),
          yes("In .beads, synced through the git remote"),
          yes("Markdown in the repository, versioned with Git"),
        ],
      },
      {
        label: "A desktop app with a window for you",
        cells: [yes(), part("No local app; Obsidian opens the same folder"), part("A web viewer on your machine"), part("A macOS menu bar app for the server, and an opt-in web view"), no("A command line; the apps are community projects"), part("A board in the terminal and in the browser")],
      },
      {
        label: "Free, with no paid tier",
        cells: [yes(), no("Cloud, from $19 a month"), no("Cloud Sync and the hosted model are paid"), yes("Team features included; you run the server"), part("Free; its pages name a hosted Beads Cloud, with no price"), yes()],
      },
      {
        label: "No telemetry",
        cells: [
          yes("It only checks for a new version, saying which one you run"),
          no("Anonymous Cloud events, which can be turned off"),
          no("Anonymous, on by default, and can be turned off"), yes("Its pages name none, and its plugins say so"),
          no("Anonymous command counts, on by default, and can be turned off"),
          yes(),
        ],
      },
      {
        label: "Windows, macOS and Linux",
        cells: [no("Windows and macOS"), yes(), yes(), part("Windows through WSL2; native Windows is experimental"), yes("FreeBSD too"), yes()],
      },
    ],
  },
  stronger: {
    title: "Where the others are stronger",
    lede: "Each of them does something better than Tisty, and it is worth saying which: the free ones that keep your notes on your disk first, then the ones with paid plans that keep them in their cloud, then the tools that give your agent a memory.",
    groups: [
      {
        title: "Free, on your disk",
        label: "What it does better than Tisty",
        items: [
          { name: "Logseq", facts: ["Open source · AGPL-3.0", "Free; Sync is paid", "On your disk", "Windows, macOS, Linux, iOS"], text: "An outliner built on linking blocks, and it runs on Linux and on phones." },
          { name: "Joplin", facts: ["Open source · AGPL-3.0", "Free; Joplin Cloud is paid", "On your disk", "Windows, macOS, Linux, Android, iOS"], text: "On every system, Linux, phones and the terminal included, with end-to-end encrypted sync to a cloud you choose." },
          { name: "Obsidian", facts: ["Closed source", "Free; Sync and Publish are paid", "On your disk", "Windows, macOS, Linux, iOS, Android"], text: "A notebook with thousands of community plugins, and apps for Linux, iOS and Android. If plugins are how you work, it is hard to beat." },
        ],
      },
      {
        title: "Paid plans, in their cloud",
        label: "What it does better than Tisty",
        items: [
          { name: "Notion", facts: ["Closed source", "Freemium", "Their servers, with an account", "Every platform"], text: "Real-time editing with a team, and apps for phones and the web. If your documents are shared work, it is built for that, once you and your data have an account there." },
          { name: "Todoist", facts: ["Closed source", "Freemium", "Their servers, with an account", "Every platform"], text: "Quicker at catching a task on the phone than anything on a desktop, on every system, Linux and the web included. When the task is done, though, what you worked out has nowhere to stay." },
          { name: "Craft", facts: ["Closed source", "Freemium", "Their cloud", "macOS, iOS, Windows, Android, web"], text: "Polished documents on Mac, Windows, iPhone, iPad, Android and the web, and pages you publish with a password and an end date." },
        ],
      },
      {
        title: "Memory for your agent",
        label: "What it does better than Tisty",
        items: [
          { name: "Basic Memory", facts: ["Open source · AGPL-3.0", "Free; Cloud is paid", "On your disk", "Windows, macOS, Linux"], text: "Finds notes by meaning, with embeddings that run on your machine, and the same Markdown opens in Obsidian. Its paid Cloud adds the web and the phone." },
          { name: "claude-mem", facts: ["Open source · Apache-2.0", "Free; Pro is paid", "On your disk", "Windows, macOS, Linux"], text: "Writes down what the agent does on its own, through hooks, without the agent having to remember, and finds it again by meaning." },
          { name: "ai-memory", facts: ["Open source · MIT", "Free", "On a server you run", "macOS, Linux, Windows via WSL2"], text: "Hands a session from one agent vendor to the next, Claude Code to Codex, with a handoff claimed exactly once, and one server you run gives a whole team the same memory, with sign-in and an audit log." },
          { name: "Beads", facts: ["Open source · MIT", "Free", "In your repository", "Windows, macOS, Linux"], text: "Lets several agents share the work of one repository: a claim is atomic, carries a lease, and the first one wins." },
          { name: "Backlog.md", facts: ["Open source · MIT", "Free", "In your repository", "Windows, macOS, Linux"], text: "Keeps tasks, docs and decisions as Markdown in the repository, next to the code and versioned with it, with a board in the terminal and in the browser." },
        ],
      },
      {
        title: "And where Tisty falls short",
        label: "What it lacks",
        items: [
          { name: "Tisty", facts: ["Open source · AGPL-3.0", "Free, no paid tier", "On your disk, no account", "Windows, macOS"], text: "Has no phone app and no Linux build, nobody edits a document with you live, it finds by words and not by meaning, and tasks from another app have to be typed again." },
        ],
      },
    ],
  },
  agent: {
    title: "Memory and context for your AI agent, over MCP",
    body: [
      "Tisty has no AI inside, on purpose: it keeps your memory and context, and the agent you already use reads them. GitHub Copilot, Claude Code, Codex or Cursor connect over its local MCP server, with no account and nothing sent over the network.",
      "An AI agent is stateless: it forgets the moment the session ends. With Tisty it asks what changed since last time, opens the task it was on with its ticked steps and dated journal, and reads a long document by its outline and one section instead of the whole file. On a 256 KB Markdown log, picking up the work costs about 99% less than rereading it.",
      "It walks the same map you see in Brainsty: one search reaches everything, the archive included, and a document's card says who cites it before the agent reads one section. What Tisty thinks is alike comes apart, found by shared words and a word list, never by a model, so the agent never takes it for a link someone wrote.",
      "It can list a document's earlier versions, kept on your computer, and go back to one. And the Agents folder keeps its rules, skills and memory as documents you read and arrange, synced to its own files if you want: the agent proposes a change, and it reaches those files only once you approve it.",
      "What it learns stays written down for next time, on your disk, where you can follow and audit it, and closing a task is always yours.",
    ],
    link: { label: "Give your AI coding agent memory that lasts between sessions", url: "https://rgment.dev/guides/ai-agent-memory-between-sessions/" },
  },
  faq: {
    title: "Questions about Tisty and AI agents",
    items: [
      { q: "Is Tisty a memory for AI coding agents?", a: "Yes. Tisty is a local app for notes, documents and tasks whose built-in MCP server gives GitHub Copilot, Claude Code, Codex or Cursor memory and context between sessions: the agent asks what changed, reads a long document by its outline and one section, and files its work as tasks you review and close." },
      { q: "Does Tisty have AI built in?", a: "No, and it sends nothing to a model. It keeps a memory you share with the agent you already use, over MCP on your own machine; what that agent reads goes wherever that agent goes, so pair it with one you trust." },
      { q: "Which AI agents work with Tisty?", a: "Any agent that speaks MCP. GitHub Copilot in VS Code, Claude Code, Codex, Cursor and Gemini CLI connect with one line, and Settings › Agents in Tisty connects the ones it finds on your computer." },
      { q: "How is Tisty different from Basic Memory, claude-mem, ai-memory, Beads or Backlog.md?", a: "Tisty is a desktop app where you and your agent share tasks and documents, and a finished task is kept whole in the archive. Basic Memory and claude-mem search by meaning, claude-mem and ai-memory record each session on their own, and ai-memory hands work from one agent to another on a server a team can share; Beads and Backlog.md keep tasks inside the code repository, and Beads lets several agents claim work. The table above says where each one is stronger." },
      { q: "Does it replace CLAUDE.md, AGENTS.md or a memory-bank folder?", a: "It sits beside them. Instructions that rarely change stay in your repository; progress, decisions, what was ruled out and what is left go in Tisty, dated, searchable and read a section at a time." },
    ],
  },
  sources: "Sources",
  back: "Download Tisty",
};

const ES: Words = {
  title: "Tisty vs Notion, Obsidian, Todoist: notas y memoria para IA",
  heading: "En qué se diferencia Tisty de Notion, Craft, Todoist, Logseq, Obsidian y Joplin",
  short: "En qué se diferencia Tisty",
  meta: "Notas, tareas y memoria local para tu agente de IA, frente a Notion, Obsidian, Todoist, Logseq, Joplin, Basic Memory, claude-mem, ai-memory, Beads y Backlog.md.",
  lede: "Una tarea terminada se guarda, no se tacha. Tisty guarda tareas y documentos en un mismo lugar y una misma búsqueda, en tu propio disco, y una tarea terminada pasa entera al archivo, con todo lo que reunió. Privado y seguro desde el principio: sin cuenta, sin anuncios, y lo que sale de tu disco puede ir cifrado de extremo a extremo. Y es la memoria de trabajo que compartes con tu agente de IA, por un servidor MCP local: tú ves el conjunto, tu agente cada detalle. Aquí está lo que hace y que las apps que quizá ya conoces no hacen, y dónde ellas son más fuertes.",
  only: "{only} de estas {total} solo Tisty las hace por completo",
  checked: "Revisado el 8 de noviembre de 2026 en las páginas de cada proyecto, enlazadas al pie; el precio de Obsidian, revisado el 23 de diciembre de 2026, y Tisty según la 1.60.0, revisada el 24 de diciembre de 2026. Un no quiere decir que sus propias páginas no lo ofrecen. Esto cambia, así que conviene ir a mirar.",
  marks: { yes: "Sí", part: "En parte", no: "No", soon: "Pronto" },
  rows: [
    {
      label: "Una tarea terminada se guarda entera",
      cells: [
        yes("Al archivo con su página, pasos, partes, bitácora y archivos, y la búsqueda la encuentra"),
        part("Se marca hecha donde está"),
        part("Al Logbook, fuera de la búsqueda"),
        part("Se oculta; la búsqueda la encuentra"),
        part("Se marca hecha donde está"),
        part("Una casilla marcada en su nota"),
        part("Se oculta en su libreta"),
      ],
    },
    {
      label: "Un documento en varios idiomas",
      cells: [yes("Un selector, y Traducir a… escribe la copia"), no("La IA traduce una copia"), no(), no(), no(), no(), no()],
    },
    {
      label: "Compartir un documento con un enlace cifrado que caduca solo",
      cells: [
        yes("Con Folio by Tisty: sin cuentas, privado, se borra tras hasta 15 días sin uso"),
        part("El enlace puede caducar; sin cifrado de extremo a extremo"),
        part("El enlace puede caducar; sin cifrado de extremo a extremo"),
        no(),
        no(),
        no(),
        no("Las notas compartidas no van cifradas"),
      ],
    },
    {
      label: "Diagramas dibujados a mano, guardados como texto Mermaid",
      cells: [
        yes("Mapas mentales, esquemas de base de datos, diagramas libres y de clases"),
        part("Mermaid como código"),
        part("Mermaid como código"),
        no(),
        no("Mermaid solo con un plugin"),
        part("Mermaid como código; Canvas guarda JSON"),
        part("Mermaid como código; la pizarra guarda JSON"),
      ],
    },
    {
      label: "Un agente (MCP) en tu equipo que no puede borrar",
      cells: [
        yes("Incluido y sin red; nunca cierra ni borra una tarea, ni borra un documento"),
        part("Alojado por Notion"),
        part("Alojado por Craft"),
        part("Alojado por Todoist"),
        part("Local en la beta DB"),
        no("Sin servidor oficial"),
        part("Local; puede mandar notas a la papelera"),
      ],
    },
    {
      label: "Gratis, sin versión de pago",
      own: "precios",
      cells: [yes(), no("Planes de pago"), no("Planes de pago"), no("Planes de pago"), no("Sync es de pago"), no("Sync y Publish son de pago"), no("Joplin Cloud es de pago")],
    },
    {
      label: "Tareas y documentos en una sola búsqueda",
      cells: [yes("Con el archivo incluido"), yes(), part("Sin las tareas del Inbox"), part("Solo tareas"), yes(), yes(), yes()],
    },
    {
      label: "Sincronizar por tu propia nube, sin servidor de ellos",
      cells: [
        yes("Google Drive, OneDrive o WebDAV, cifrado de extremo a extremo si quieres, o cualquier carpeta"),
        no(),
        part("Una carpeta en macOS, no recomendada entre equipos"),
        no(),
        part("Cualquier carpeta sincronizada, en la app de archivos"),
        yes("Cualquier carpeta sincronizada"),
        yes("OneDrive, Dropbox, WebDAV o S3"),
      ],
    },
    {
      label: "Cifrado de extremo a extremo con una llave que solo tú tienes",
      cells: [yes("Opcional, con una frase de 24 palabras"), no(), no(), no(), part("Con Sync, de pago"), part("Con Sync, de pago"), yes()],
    },
    {
      label: "Tus datos en archivos que se leen sin la app",
      cells: [
        yes("Markdown y un registro legible"),
        no(),
        no(),
        no(),
        part("Markdown en la app de archivos; una base de datos en DB"),
        yes("Markdown"),
        no("Una base de datos; Markdown al exportar"),
      ],
    },
    {
      label: "Sin cuenta",
      cells: [yes(), no(), no(), no(), yes("Solo la piden Sync y Publish"), yes("Solo la piden Sync y Publish"), yes()],
    },
    {
      label: "Sin telemetría",
      cells: [
        yes("Solo busca si hay versión nueva y dice cuál tienes"),
        no(),
        no(),
        no("Google Analytics, entre otros"),
        no("Datos de uso, que se pueden apagar"),
        yes(),
        yes("Nada sin tu permiso"),
      ],
    },
    {
      label: "Código abierto",
      cells: [yes("AGPL-3.0-only"), no(), no(), no(), yes("AGPL-3.0"), no(), yes("AGPL-3.0")],
    },
    {
      label: "Apps para el teléfono",
      cells: [no(), yes(), yes(), yes(), yes(), yes(), yes()],
    },
    {
      label: "Linux",
      cells: [no(), no(), no(), yes(), yes(), yes(), yes()],
    },
  ],
  memory: {
    title: "Memoria para tu agente: Basic Memory, claude-mem, ai-memory, Beads y Backlog.md",
    lede: "Si buscas memoria para tu agente de IA, estas son las herramientas que encuentras. Cada una responde a otra necesidad: Basic Memory es una base de conocimiento en Markdown que tu agente escribe, claude-mem anota cada sesión por sí solo, ai-memory es un servidor que tú corres donde un agente le pasa su trabajo al siguiente, y Beads y Backlog.md llevan las tareas dentro de un repositorio de código. Tisty es la app de escritorio donde tú y tu agente guardan tareas y documentos juntos.",
    checked: "Revisado el 10 de diciembre de 2026 en las páginas de cada proyecto, enlazadas al pie; ai-memory según su versión 3.7.4, Backlog.md según la 2.0.6, revisada el 23 de diciembre de 2026, y Tisty según la 1.60.0, revisada el 24 de diciembre de 2026. Un no quiere decir que sus propias páginas no lo ofrecen.",
    rows: [
      {
        label: "En tu equipo, sin cuenta",
        cells: [
          yes(),
          yes("Cloud, que es opcional, pide una"),
          part("Se guarda en tu equipo; un modelo que eliges, con tu plan o una clave, resume cada sesión"), yes("Un servidor que tú corres, en este equipo o en otro"),
          yes(),
          yes(),
        ],
      },
      {
        label: "Atiende a tu agente por MCP",
        cells: [yes("Incluido y sin red"), yes(), yes("Herramientas de búsqueda; captura por hooks"), yes("Además de hooks, en más de veinte agentes"), yes("Con beads-mcp; su comando bd va primero"), no("Se quitó en la 2.0; los agentes usan su línea de comandos")],
      },
      {
        label: "Busca por significado, no solo por palabras",
        cells: [no("Por palabras y una lista de palabras, nunca con un modelo"), yes("Embeddings locales, activos por defecto"), yes("Chroma, junto a la búsqueda por palabras"), part("Los vectores son opcionales; por defecto busca palabras, entidades y enlaces"), no("Búsqueda de texto"), no("Búsqueda aproximada")],
      },
      {
        label: "Anota por sí solo lo que hizo el agente",
        cells: [
          part("Los hooks le traen sus tareas abiertas y le devuelven el turno una vez si no anotó nada; escribe el agente"),
          part("Su plugin para Claude Code guarda un punto de control antes de compactar"),
          yes("Los hooks capturan cada llamada a una herramienta; un modelo las resume"), yes("Los hooks capturan prompts y llamadas a herramientas, sin modelo por defecto"),
          no("Sus hooks traen contexto; el agente crea los issues"),
          no("Registra los cambios de estado y las casillas marcadas, no quién los hizo; el resto lo escribe el agente"),
        ],
      },
      {
        label: "Varios agentes toman trabajo sin quedarse con la misma tarea",
        cells: [part("Una sesión lleva cada tarea; tomarla se avisa, y las demás anotan en su paso"), no(), no(), part("Un relevo de un agente al siguiente se toma una sola vez"), yes("Tomar una tarea es atómico y tiene plazo: gana el primero"), part("Se detiene y pide confirmar antes de tomar una tarea ya asignada")],
      },
      {
        label: "Tareas y documentos en un mismo lugar",
        cells: [yes("Un mismo lugar y una misma búsqueda, el archivo incluido"), part("Notas; una tarea es una nota con un esquema"), no("Observaciones y resúmenes de sesión"), part("Páginas de wiki y relevos; sin lista de tareas"), part("Issues con notas, y memorias del proyecto"), yes("Tareas, documentos y decisiones")],
      },
      {
        label: "Una tarea terminada se guarda entera",
        cells: [
          yes("Al archivo con sus pasos, bitácora y archivos, y la búsqueda la encuentra"),
          part("Una tarea es una nota, y sigue ahí"),
          no("Guarda observaciones, no tareas"), no("Páginas de sesión y relevos, no tareas"),
          part("Se cierra donde está; las viejas se pueden resumir, o borrar con bd gc"),
          part("Queda en Git; archivada, es de solo lectura"),
        ],
      },
      {
        label: "El agente nunca borra tu trabajo",
        cells: [
          yes("Nunca cierra ni borra una tarea, ni borra un documento"),
          no("Puede borrar notas; un modo de solo lectura apaga toda escritura"),
          no("Sus páginas no lo prometen"), no("Puede borrar una página; git guarda un punto para recuperarla"),
          no("bd gc borra los issues cerrados hace 90 días o más"),
          no("Puede borrar una tarea ya archivada"),
        ],
      },
      {
        label: "Tu memoria en archivos que se leen sin la herramienta",
        cells: [yes("Markdown y un registro legible"), yes("Markdown, con un índice SQLite"), no("SQLite y Chroma"), yes("Markdown en una wiki con git; el índice se rehace desde ahí"), part("Una base de datos Dolt, exportada a JSONL"), yes("Markdown")],
      },
      {
        label: "Vive en el repositorio, junto al código",
        cells: [
          no("Fuera de él a propósito: una memoria para proyectos, ramas y equipos"),
          part("Cualquier carpeta, ~/basic-memory por defecto"),
          no("En tu carpeta personal"), no("En la carpeta de datos del servidor, una wiki por proyecto"),
          yes("En .beads, sincronizado por el remoto de git"),
          yes("Markdown en el repositorio, versionado con Git"),
        ],
      },
      {
        label: "Una app de escritorio con una ventana para ti",
        cells: [yes(), part("Sin app local; Obsidian abre la misma carpeta"), part("Un visor web en tu equipo"), part("Una app de barra de menú en macOS para el servidor, y una vista web opcional"), no("Una línea de comandos; las apps son de la comunidad"), part("Un tablero en la terminal y en el navegador")],
      },
      {
        label: "Gratis, sin versión de pago",
        cells: [yes(), no("Cloud, desde 19 USD al mes"), no("Cloud Sync y el modelo alojado son de pago"), yes("Con lo de equipo incluido; el servidor lo corres tú"), part("Gratis; sus páginas nombran un Beads Cloud alojado, sin precio"), yes()],
      },
      {
        label: "Sin telemetría",
        cells: [
          yes("Solo busca si hay versión nueva y dice cuál tienes"),
          no("Eventos anónimos de Cloud, que se pueden apagar"),
          no("Anónima, activa por defecto, y se puede apagar"), yes("Sus páginas no nombran ninguna, y sus plugins lo dicen"),
          no("Conteos anónimos de comandos, activos por defecto, y se pueden apagar"),
          yes(),
        ],
      },
      {
        label: "Windows, macOS y Linux",
        cells: [no("Windows y macOS"), yes(), yes(), part("Windows por WSL2; en Windows nativo es experimental"), yes("También FreeBSD"), yes()],
      },
    ],
  },
  stronger: {
    title: "Dónde los otros son más fuertes",
    lede: "Cada uno hace algo mejor que Tisty, y vale la pena decir qué: primero los gratuitos que guardan tus notas en tu disco, después los que tienen planes de pago y las guardan en su nube, y al final las herramientas que le dan memoria a tu agente.",
    groups: [
      {
        title: "Gratis y en tu disco",
        label: "Lo que hace mejor que Tisty",
        items: [
          { name: "Logseq", facts: ["Código abierto · AGPL-3.0", "Gratis; Sync se paga", "En tu disco", "Windows, macOS, Linux, iOS"], text: "Un esquematizador hecho para enlazar bloques, y funciona en Linux y en el teléfono." },
          { name: "Joplin", facts: ["Código abierto · AGPL-3.0", "Gratis; Joplin Cloud se paga", "En tu disco", "Windows, macOS, Linux, Android, iOS"], text: "En todos los sistemas, Linux, el teléfono y la terminal incluidos, con sincronización cifrada de extremo a extremo a la nube que elijas." },
          { name: "Obsidian", facts: ["Código cerrado", "Gratis; Sync y Publish se pagan", "En tu disco", "Windows, macOS, Linux, iOS, Android"], text: "Un cuaderno con miles de plugins de la comunidad y apps para Linux, iOS y Android. Si trabajas a punta de plugins, cuesta superarlo." },
        ],
      },
      {
        title: "Con planes de pago y en su nube",
        label: "Lo que hace mejor que Tisty",
        items: [
          { name: "Notion", facts: ["Código cerrado", "Freemium", "En sus servidores, con cuenta", "Todas las plataformas"], text: "Edición en tiempo real con un equipo, y apps para el teléfono y la web. Si tus documentos son trabajo compartido, está hecho para eso, una vez que tú y tus datos tienen cuenta ahí." },
          { name: "Todoist", facts: ["Código cerrado", "Freemium", "En sus servidores, con cuenta", "Todas las plataformas"], text: "Más rápido para anotar una tarea en el teléfono que cualquier cosa de escritorio, en todos los sistemas, Linux y la web incluidos. Pero cuando la tarea termina, lo que resolviste no tiene dónde quedarse." },
          { name: "Craft", facts: ["Código cerrado", "Freemium", "En su nube", "macOS, iOS, Windows, Android, web"], text: "Documentos muy cuidados en Mac, Windows, iPhone, iPad, Android y la web, y páginas que publicas con contraseña y fecha de término." },
        ],
      },
      {
        title: "Memoria para tu agente",
        label: "Lo que hace mejor que Tisty",
        items: [
          { name: "Basic Memory", facts: ["Código abierto · AGPL-3.0", "Gratis; Cloud es de pago", "En tu disco", "Windows, macOS, Linux"], text: "Encuentra notas por su significado, con embeddings que corren en tu equipo, y el mismo Markdown se abre en Obsidian. Su Cloud de pago suma la web y el teléfono." },
          { name: "claude-mem", facts: ["Código abierto · Apache-2.0", "Gratis; Pro es de pago", "En tu disco", "Windows, macOS, Linux"], text: "Anota por sí solo lo que hace el agente, con hooks, sin que el agente tenga que acordarse, y lo vuelve a encontrar por su significado." },
          { name: "ai-memory", facts: ["Código abierto · MIT", "Gratis", "En un servidor que tú corres", "macOS, Linux, Windows por WSL2"], text: "Pasa una sesión de un agente de una marca al de otra, de Claude Code a Codex, con un relevo que se toma una sola vez, y un solo servidor que tú corres le da a todo un equipo la misma memoria, con acceso por usuario y registro de auditoría." },
          { name: "Beads", facts: ["Código abierto · MIT", "Gratis", "En tu repositorio", "Windows, macOS, Linux"], text: "Deja que varios agentes se repartan el trabajo de un repositorio: tomar una tarea es atómico, tiene plazo y gana el primero." },
          { name: "Backlog.md", facts: ["Código abierto · MIT", "Gratis", "En tu repositorio", "Windows, macOS, Linux"], text: "Guarda tareas, documentos y decisiones en Markdown dentro del repositorio, junto al código y versionados con él, con un tablero en la terminal y en el navegador." },
        ],
      },
      {
        title: "Y donde Tisty se queda corto",
        label: "Lo que le falta",
        items: [
          { name: "Tisty", facts: ["Código abierto · AGPL-3.0", "Gratis, sin versión de pago", "En tu disco, sin cuenta", "Windows, macOS"], text: "No tiene app para el teléfono ni versión para Linux, nadie edita un documento contigo en vivo, busca por palabras y no por significado, y las tareas de otra app hay que escribirlas de nuevo." },
        ],
      },
    ],
  },
  agent: {
    title: "Memoria y contexto para tu agente de IA, por MCP",
    body: [
      "Tisty no trae IA dentro, a propósito: guarda tu memoria y tu contexto, y el agente que ya usas los lee. GitHub Copilot, Claude Code, Codex o Cursor se conectan por su servidor MCP local, sin cuenta y sin enviar nada por la red.",
      "Un agente de IA no guarda estado: olvida en cuanto termina la sesión. Con Tisty pregunta qué cambió desde la última vez, abre la tarea en la que estaba con sus pasos marcados y su bitácora con fechas, y lee un documento largo por su índice y una sección en vez del archivo entero. Sobre una bitácora de 256 KB en Markdown, retomar el trabajo cuesta cerca de un 99 % menos que releerla.",
      "Recorre el mismo mapa que ves en Brainsty: una sola búsqueda llega a todo, el archivo incluido, y la ficha de un documento dice quién lo cita antes de que el agente lea una sección. Lo que Tisty cree que se parece llega aparte, encontrado por palabras en común y una lista de palabras, nunca por un modelo, así que el agente nunca lo toma por un enlace que alguien escribió.",
      "Puede listar las versiones anteriores de un documento, guardadas en tu equipo, y volver a una. Y la carpeta Agentes guarda sus reglas, skills y memoria como documentos que lees y ordenas, sincronizados con sus propios archivos si quieres: el agente propone un cambio, y llega a esos archivos solo cuando tú lo apruebas.",
      "Lo que aprende queda escrito para la próxima vez, en tu disco, donde puedes seguirlo y revisarlo, y cerrar una tarea siempre es tuyo.",
    ],
    link: { label: "Dale a tu agente de IA una memoria que dure entre sesiones", url: "https://rgment.dev/es/guias/memoria-para-tu-agente-de-ia-entre-sesiones/" },
  },
  faq: {
    title: "Preguntas sobre Tisty y los agentes de IA",
    items: [
      { q: "¿Tisty sirve como memoria para agentes de IA de programación?", a: "Sí. Tisty es una app local de notas, documentos y tareas cuyo servidor MCP integrado les da a GitHub Copilot, Claude Code, Codex o Cursor memoria y contexto entre sesiones: el agente pregunta qué cambió, lee un documento largo por su índice y una sección, y anota su trabajo como tareas que tú revisas y cierras." },
      { q: "¿Tisty trae IA integrada?", a: "No, y no le envía nada a ningún modelo. Guarda una memoria que compartes con el agente que ya usas, por MCP y en tu propio equipo; lo que ese agente lee va adonde va ese agente, así que úsalo con uno en el que confíes." },
      { q: "¿Qué agentes de IA funcionan con Tisty?", a: "Cualquiera que hable MCP. GitHub Copilot en VS Code, Claude Code, Codex, Cursor y Gemini CLI se conectan con una línea, y Configuración › Agentes en Tisty conecta los que encuentra en tu equipo." },
      { q: "¿En qué se diferencia Tisty de Basic Memory, claude-mem, ai-memory, Beads o Backlog.md?", a: "Tisty es una app de escritorio donde tú y tu agente comparten tareas y documentos, y una tarea terminada se guarda entera en el archivo. Basic Memory y claude-mem buscan por significado, claude-mem y ai-memory anotan cada sesión por sí solos, y ai-memory pasa el trabajo de un agente a otro en un servidor que un equipo puede compartir; Beads y Backlog.md guardan las tareas dentro del repositorio de código, y Beads deja que varios agentes se repartan el trabajo. La tabla de arriba dice dónde es más fuerte cada uno." },
      { q: "¿Reemplaza a CLAUDE.md, AGENTS.md o una carpeta memory-bank?", a: "Va al lado. Las instrucciones que casi no cambian siguen en tu repositorio; el avance, las decisiones, lo descartado y lo que falta van en Tisty, con fecha, buscables y leídos una sección a la vez." },
    ],
  },
  sources: "Fuentes",
  back: "Descargar Tisty",
};

export const TISTY: Comparison = {
  updated: "2026-12-24",
  rivals: RIVALS,
  sources: SOURCES,
  memory: { updated: "2026-12-24", rivals: MEMORY_RIVALS },
  en: EN,
  es: ES,
};

# Claude's tools: files, web search, Research, connectors and skills

Out of the box, Claude answers from what it learned in training. **Tools** let it go further: read your files, look at photos, search the live web, write a cited research report, connect to apps like Google Drive, and follow reusable **skills**. This lesson explains each tool, when to switch it on, and the safety habits that go with it.

## The big picture

```mermaid
flowchart TB
    U["Your question"] --> C["Claude"]
    C --> F["Files & images<br/>you upload"]
    C --> W["Web search<br/>(live pages)"]
    C --> R["Research<br/>(many searches → cited report)"]
    C --> K["Connectors<br/>(Drive, Gmail, calendars…)"]
    C --> S["Skills<br/>(saved ways of doing a task)"]
    F & W & R & K & S --> A["A more grounded answer"]
```

Most tools are turned on from the **+** or tools menu in the message box, or in **Settings → Connectors / Capabilities**. Availability depends on your plan and changes over time, so check the Help Center if you can't find one.

## 1. Files and images

You can upload **PDFs, documents, spreadsheets, code files and photos**, then ask about them.

| Upload | Try asking |
|---|---|
| Your class notes (PDF) | "Make 10 quiz questions using only these notes." |
| A photo of a worksheet | "Explain question 3 step by step, but don't give the final answer." |
| A graph from a textbook | "What trend does this graph show? What could explain it?" |
| A long article | "Summarise in 5 bullets, quoting the sentence each point comes from." |

Asking Claude to **quote** the part it used (lesson 10's reference-text idea) makes answers easier to check.

## 2. Web search: current information with sources

With **web search** on, Claude can look things up on the live internet and show **links** to the pages it used. Use it for:

- anything **recent** (news, new laws, prices, sports results);
- anything **after Claude's knowledge cutoff**;
- when you need **sources** you can open and check.

> Search the web: what are the current entry requirements for the [COURSE] at [UNIVERSITY]? Link to the official page.

:::warn Check the links, not just the answer
Web search reduces made-up answers but doesn't remove them: Claude can misread a page, or rely on a poor source. Open the important links and confirm they say what Claude claims (lesson 6). Prefer official sources: government sites, universities, the organisation itself.
:::

## 3. Research: deeper, multi-step reports

**Research** mode goes further than a single search. Claude plans several searches, reads many sources (and your connected apps, if you allow it), then writes a longer **report with citations**. It takes minutes rather than seconds.

```mermaid
flowchart LR
    Q["Big question"] --> P["Claude plans<br/>what to look up"] --> S["Many searches<br/>and readings"] --> W["Writes a report<br/>with citations"] --> Y["You check the<br/>key sources"]
```

Good for: comparing universities or courses, background research for a project, understanding a complex current issue from several viewpoints. For homework, use the report to **learn and find sources**, then write in your own words, following your school's rules.

## 4. Connectors: Claude and your apps

**Connectors** link Claude to services you already use, such as Google Drive, Gmail, Google Calendar, Slack, Notion, GitHub and many more. Once connected, Claude can, for example, find a document in your Drive or summarise this week's calendar.

Connectors are built on an open standard called **MCP (Model Context Protocol)**, a common way for AI apps to plug into tools and data. You'll meet MCP again in the agents module.

Safety habits:

- **Connect only what you need**, and only accounts you're allowed to use with AI (school and work accounts may have rules).
- **Read the permissions** a connector asks for. Read-only is safer than read-and-send.
- **Disconnect** connectors you no longer use.
- Remember that content Claude reads from connected apps (an email, a shared document) can contain misleading or even malicious instructions. That's **prompt injection** (Path 18), and why Claude asks before taking important actions.

## 5. Skills: saved ways of doing a task

A **skill** is a packaged set of instructions, examples and files that teaches Claude to do a particular task *your way*, for example "format my lab reports like this", "make slides in our school's template", or "review code using this checklist". When a task matches a skill, Claude can use it automatically.

Anthropic provides some built-in skills (for example for creating documents, spreadsheets and presentations), and you can create your own. Think of a skill as a reusable, shareable super-prompt (lesson 14) with attachments.

## 6. Voice and mobile extras

The mobile and desktop apps offer **voice**: speak your question and hear the answer. It's great for practising a language, revising while walking, or if typing is hard for you. The phone camera also makes it easy to upload a photo of a page or problem.

## Choosing the right tool

| Situation | Best tool |
|---|---|
| "Explain my teacher's PDF" | **Upload the file** |
| "What happened in yesterday's election?" | **Web search** |
| "Compare 5 universities' computer science courses" | **Research** |
| "Find the project brief in my Google Drive" | **A connector** |
| "Always format my lab reports this way" | **A skill** (or a Project with instructions) |
| "Practise Spanish conversation on the bus" | **Voice** |

:::lab Try it: Which Claude feature?
Finish the [Which Claude Feature? lab](#/labs/ai-claudepicker): several situations are best solved by web search, Research, files or a connector.
:::

:::challenge Test yourself
Why should you turn on web search when asking about this year's exam dates?

<details><summary>Show answer</summary>Exam dates change every year and are likely to be after Claude's <strong>knowledge cutoff</strong>. Web search lets Claude find the current official page, and gives you a link to verify it yourself.</details>
:::

:::challenge Safety check
A connector asks for permission to "read, send and delete your email". You only want Claude to summarise newsletters. What do you do?

<details><summary>Show answer</summary>Don't grant more than you need. Look for a read-only option, or skip the connector and paste in the newsletter text yourself. Broad permissions mean bigger damage if something goes wrong, for example through a malicious email.</details>
:::

## Key terms

- **Web search**: a tool that lets Claude look up live web pages and cite them.
- **Research**: a mode where Claude runs many searches and writes a cited report.
- **Connector**: a link between Claude and another app or service.
- **MCP (Model Context Protocol)**: an open standard for connecting AI apps to tools and data.
- **Skill**: a packaged set of instructions and files that teaches Claude a task your way.

???refs
- [Anthropic Academy](https://anthropic.skilljar.com/) — free courses including Claude 101 and an introduction to agent skills.
- [Claude Help Center](https://support.claude.com/) — current guides for web search, Research, connectors and skills.
- [Model Context Protocol](https://modelcontextprotocol.io/) — the official site for the open standard behind connectors.
???

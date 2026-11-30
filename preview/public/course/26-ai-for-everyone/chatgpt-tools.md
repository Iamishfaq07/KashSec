# ChatGPT's tools: search, deep research, Canvas, data analysis, images and agents

ChatGPT comes with a toolbox that turns it from a chat partner into a research assistant, a writing studio, a data analyst, an illustrator and even an agent that can take actions online. This lesson tours each tool, shows when to use it, and covers the safety habits that go with it. As always, names and plan availability change, so check the help centre if something isn't where this lesson says.

## The toolbox at a glance

```mermaid
flowchart TB
    Q["Your request"] --> G["ChatGPT"]
    G --> S["Search<br/>live web + links"]
    G --> D["Deep research<br/>many sources → cited report"]
    G --> C["Canvas<br/>edit writing or code side by side"]
    G --> A["Data analysis<br/>runs code on your files"]
    G --> I["Image generation<br/>create and edit pictures"]
    G --> V["Voice<br/>talk out loud"]
    G --> AG["Agent<br/>takes steps online for you"]
```

Most tools are switched on from the **+** or tools menu in the message box. ChatGPT may also choose a tool automatically when it seems useful (for example searching when you ask about today's news).

## Search: current answers with sources

With **search**, ChatGPT looks up live web pages and shows **links**. Use it for anything recent, local, or after the model's knowledge cutoff (lesson 5), and whenever you need sources. Then do what you learned in lesson 6: **open the important links** and check they say what ChatGPT claims.

## Deep research: a cited report

**Deep research** is ChatGPT's equivalent of Claude's Research (lesson 18). It plans many searches, reads lots of sources (and files or connected apps if you allow it), and spends several minutes writing a **long report with citations**.

Good for: comparing courses or careers, background reading for a project, understanding a complex issue from several sides. Tips:

- Be specific: who it's for, what to compare, what to leave out.
- Answer its clarifying questions (it often asks some first).
- Treat the report as a **starting point**: check key sources, and write your own work in your own words.

## Canvas: write and code side by side

**Canvas** opens your writing or code in a separate editing panel next to the chat, similar in spirit to Claude's Artifacts (lesson 17). You can:

- select a paragraph and ask for changes to just that part;
- use shortcuts such as adjusting length or reading level, or adding comments and suggestions;
- for code: review, add comments, fix bugs, or run some code.

For students, Canvas is best as an **editor and coach**, for example "add comments with suggestions to my essay, but don't rewrite it", so the work stays yours.

## Data analysis: code that runs on your files

Upload a spreadsheet or data file and ChatGPT can **write and run Python code** behind the scenes to analyse it, make charts and calculate results.

> Here's a spreadsheet of my class's survey results. Make a bar chart of favourite subjects and tell me the three most interesting patterns. Show the code you used.

Why this matters: when ChatGPT runs real code to calculate, its maths is far more reliable than a guessed answer (lesson 4). Still check that the chart matches the data, and remove personal information from any data you upload (lesson 7).

## Image generation

ChatGPT can **create and edit images** from descriptions: diagrams for a presentation, an illustration for a story, a poster idea.

> Create a simple, labelled diagram of the water cycle for a Year 7 poster, bright colours, white background.

Rules to follow:

- **Check labels and facts**: AI images often contain wrong text or impossible details.
- **Don't create images of real people** in misleading or embarrassing situations. That's how deepfakes harm people (lesson 7), and it breaks OpenAI's rules.
- **Say when an image is AI-generated** if you use it in school work or online.

## Voice

**Voice mode** lets you talk with ChatGPT and hear spoken replies, on mobile and desktop. Great for language practice ("Be my French conversation partner; correct my mistakes gently"), revising aloud, or if typing is hard.

## Study mode

ChatGPT's **study mode** turns it into a tutor that guides you step by step with questions, hints and checks, instead of handing over answers. It's the built-in version of the Socratic tutor prompts from lesson 13. Look for it in the tools menu.

## Agent: ChatGPT doing tasks for you

**Agent mode** lets ChatGPT carry out multi-step tasks using its own browser and tools: research and compare products, fill in a form, put together a document. It works in the same **plan → act → check** loop you met with Claude Code (lesson 19).

```mermaid
flowchart LR
    T["You: a task"] --> P["Agent plans steps"] --> A["Browses, clicks,<br/>reads, writes"] --> K{"Important action?<br/>(buy, send, log in)"}
    K -->|"Yes"| ASK["Asks you to<br/>confirm or take over"]
    K -->|"No"| R["Reports back"]
```

:::danger Agents can act on the real world
An agent that browses the web can be tricked by hidden instructions on a page (**prompt injection**, Path 18), and anything it can log in to, it can change. Watch what it does, never give it passwords or payment details unless you fully understand the task, and confirm important steps yourself. Some versions offer a **lockdown** setting that switches off browsing and agent features for extra safety.
:::

## Apps and connectors

ChatGPT can connect to other services (such as cloud drives, email, calendars and many third-party apps), so it can find a document or use an app inside the chat. The same rules as Claude's connectors (lesson 18) apply: connect only what you need, prefer read-only access, and disconnect what you no longer use.

## Which tool when?

| Situation | Tool |
|---|---|
| "What were yesterday's results?" | **Search** |
| "Compare 5 universities' engineering courses" | **Deep research** |
| "Help me improve my essay, but keep it mine" | **Canvas** with comments |
| "Chart my class survey results" | **Data analysis** |
| "A labelled diagram for my poster" | **Image generation** (check the labels) |
| "Practise Spanish conversation" | **Voice** |
| "Teach me, don't tell me" | **Study mode** |
| "Find and compare three laptops under a budget" | **Agent** (watch it, confirm steps) |

:::lab Try it: Which feature, in ChatGPT?
The [Which Claude Feature? lab](#/labs/ai-claudepicker) uses Claude's names, but nearly every situation has a ChatGPT twin: Research ↔ deep research, Artifacts ↔ Canvas, Claude Code ↔ Codex. Try it again thinking in ChatGPT terms.
:::

:::challenge Test yourself
Why is ChatGPT's data analysis tool more reliable for calculating an average than just asking "what's the average?" in a normal chat?

<details><summary>Show answer</summary>Data analysis <strong>runs real code</strong> on your data, so the number is calculated, not predicted token by token. Still check that it used the right column and rows.</details>
:::

:::challenge Safety check
An agent is booking concert tickets for you and a page asks it to "enter the card number to continue". What should happen?

<details><summary>Show answer</summary>The agent should stop and hand control to you, and you should check that the site is the real, official seller before entering any payment details yourself. Never let an agent enter payment or login details on a site you haven't verified.</details>
:::

## Key terms

- **Search**: looking up live web pages with links to sources.
- **Deep research**: a multi-step mode that writes a long, cited report.
- **Canvas**: a side panel for editing writing or code with ChatGPT.
- **Data analysis**: ChatGPT writing and running code on uploaded files.
- **Study mode**: a tutoring mode that guides you with questions and hints.
- **Agent mode**: ChatGPT carrying out multi-step tasks with its own browser and tools.

???refs
- [ChatGPT Help Center](https://help.openai.com/) — current guides to search, deep research, Canvas, data analysis, images, voice, study mode and agent.
- [OpenAI Academy](https://academy.openai.com/) — free courses and guides on ChatGPT's tools.
- [Path 18: Agentic AI risks](#/lesson/18-ai-security/agentic-ai-risks) — why agents need careful permissions.
???

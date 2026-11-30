# Claude Artifacts: building documents, tools and apps in chat

Most chatbot answers are just text in the conversation. Claude can also create **Artifacts**: standalone things that open in their own panel beside the chat, such as a document, a diagram, a chart, a web page, a quiz app or a small game. You can see it, use it, change it by asking, and share it. For students, Artifacts turn "explain this" into "build me something I can actually use to learn this".

## What counts as an Artifact?

Claude makes an Artifact when the result is substantial and useful on its own, like something you'd save or reuse:

| Type | Examples |
|---|---|
| **Documents** | A revision sheet, a study plan, an essay outline, a cover letter draft |
| **Diagrams and charts** | A flowchart of the water cycle, a timeline of WWII, a bar chart of your test scores |
| **Interactive tools** | A flashcard app, a quiz with scoring, a unit converter, a revision timer |
| **Web pages** | A simple website for your club, a one-page portfolio |
| **Code** | A Python script, a small game, an HTML page |
| **Slides and designs** | A short presentation, a poster layout |

```mermaid
flowchart LR
    P["You: 'Make me a flashcard app<br/>for these 20 French words'"] --> C["Claude writes the app"]
    C --> A["Artifact panel:<br/>a working app you can click"]
    A --> E["You: 'Add a score counter<br/>and shuffle button'"]
    E --> C
```

## Making your first Artifact

Try this:

> Make an interactive quiz app for these 10 capital cities: France, Japan, Brazil, Kenya, Canada, India, Egypt, Australia, Mexico, Norway. Show one country at a time with 4 answer buttons, give instant feedback, and show my score at the end. Make it colourful and easy to read.

Claude writes the code and shows a **working quiz** in the panel. You don't need to understand the code to use it. Then iterate with follow-ups (lesson 12):

- "Add a timer of 10 seconds per question."
- "Make the buttons bigger for my phone."
- "Add a 'try again with only the ones I got wrong' button."

Each change creates a new **version**; you can usually flip back to earlier versions if a change makes things worse.

## Artifacts for learning: ideas

| Instead of… | Ask Claude for an Artifact like… |
|---|---|
| Reading a list of dates | "An interactive timeline of the French Revolution I can click through" |
| A wall of chemistry notes | "A one-page revision sheet with headings, key terms in bold and a diagram" |
| Memorising formulas | "A flashcard app for these physics formulas, with a 'mark as known' button" |
| Planning alone | "A weekly study planner table I can print" |
| Practising maths | "A practice tool that generates random fraction questions and checks my answers" |

:::tip Learn from the code
If you're curious about programming, ask: *"Explain how this app works, in simple words, one part at a time."* Artifacts are a friendly first look at real HTML, CSS and JavaScript, and a bridge to the coding lessons later.
:::

## Sharing and publishing

You can usually **share** an Artifact with others (for example your study group) through a link, and other people may be able to **open and remix** it in their own Claude account. Some Artifacts can be **published** so anyone with the link can use them.

Before sharing, check:

- **No private information** inside (names, contact details, other people's work).
- **It's correct**: a quiz with wrong answers teaches wrong facts to everyone who uses it. Run the CHECK routine on the content (lesson 6).
- **You're allowed**: don't publish school material or copyrighted text you don't have rights to.

## AI-powered Artifacts and live data

Some Artifacts can themselves use Claude, for example a "practice conversation partner" app for language learning that responds to what you type. Recent versions can also create **live Artifacts** that refresh with current data from services you've connected (lesson 18). These features change quickly, so check the Help Center for what your plan supports.

:::warn Treat shared Artifacts like any unknown app
An Artifact someone else made can contain mistakes, or try to trick you (for example a fake login form asking for your password). Never type passwords or private details into an Artifact you didn't make, and be cautious with AI-powered ones that ask you to share information.
:::

:::lab Try it: Which Claude feature?
The [Which Claude Feature? lab](#/labs/ai-claudepicker) includes situations where an Artifact is the best tool, and some where it isn't.
:::

## When not to use an Artifact

- For a **quick answer** ("what's the capital of Peru?"), plain chat is faster.
- For **graded work you must do yourself**, building it with Claude may break the rules, even if it looks impressive. Ask your teacher.
- For **anything important**, the app only looks right; you still need to check the content.

:::challenge Test yourself
You asked for a vocabulary quiz Artifact, and one answer is wrong. What's the best fix?

<details><summary>Show answer</summary>Tell Claude exactly what's wrong ("Question 4: the answer should be 'reluctant', not 'abundant'") so it updates the Artifact, then check the other answers too before using or sharing it.</details>
:::

:::challenge Pick the right tool
Which of these deserve an Artifact? (a) "What does photosynthesis mean?" (b) "A one-page printable revision sheet for my biology topics" (c) "An interactive times-tables game for my little brother".

<details><summary>Show answer</summary><strong>(b) and (c).</strong> They're substantial, reusable things. (a) is a quick question; a normal chat answer is better.</details>
:::

## Key terms

- **Artifact**: a standalone document, tool, diagram or app Claude creates in a panel beside the chat.
- **Version**: a saved state of an Artifact after each change.
- **Remix**: making your own copy of someone else's shared Artifact to change it.
- **Publish / share**: giving others a link to use an Artifact.

???refs
- [Anthropic Academy: Claude 101](https://anthropic.skilljar.com/) — Anthropic's free course covering Artifacts and other everyday features.
- [Claude Help Center](https://support.claude.com/) — how to create, share and publish Artifacts on your plan.
???

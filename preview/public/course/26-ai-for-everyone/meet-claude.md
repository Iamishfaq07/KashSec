# Meet Claude: models, apps and how to choose

Welcome to Module 3, all about **Claude**. You already know how chatbots work and how to prompt them well. Now you'll learn Claude's own features, step by step, so you can use it confidently for study, projects and, later, coding. This module follows the same topics as Anthropic's free **Claude 101** course on Anthropic Academy, and links to it so you can earn the official certificate afterwards.

## Who makes Claude?

**Claude** is made by **Anthropic**, an AI safety and research company founded in 2021. Anthropic's stated focus is building AI that is helpful, honest and harmless. One way it does this is training Claude with a written set of principles, which it calls Claude's **constitution** (you met this idea in lesson 4).

What this means for you in practice:

- Claude is designed to **say when it's unsure** rather than invent an answer (though it can still be wrong, so keep using CHECK).
- It will **decline** some requests that could cause harm, and usually explain why.
- It aims to be **direct and honest**, including disagreeing with you politely when you're mistaken.

## The Claude model family

"Claude" isn't one model. It's a **family** of models with different strengths. Anthropic names them by tier, and releases new versions regularly (so version numbers like 4.8 or 5.5 keep changing).

```mermaid
flowchart LR
    H["Haiku<br/>Fastest and lightest<br/>Quick, simple tasks"] --> S["Sonnet<br/>Balanced<br/>Everyday work and coding"]
    S --> O["Opus<br/>Very capable<br/>Hard problems, deep work"]
    O --> F["Fable<br/>Most capable<br/>The hardest, longest tasks"]
```

| Tier | Think of it as… | Good for |
|---|---|---|
| **Haiku** | A quick helper | Short answers, quick summaries, simple questions |
| **Sonnet** | A strong all-rounder | Most study tasks, writing, everyday coding |
| **Opus** | A deep thinker | Complex reasoning, big projects, careful analysis |
| **Fable** | Anthropic's most capable model | The most demanding, long-running work |

Which models you can pick depends on your plan. You don't need to memorise this: the **model picker** in the app shows what's available, usually with a short description. A good default: **use the app's recommended model**, and switch to a more capable one only when a task is genuinely hard.

:::tip Thinking
Many Claude models can **think before answering** (lesson 4). In the app this may appear as a thinking or extended-thinking option, or happen automatically. It helps on maths, planning and code; for quick questions you won't notice it.
:::

## Where you can use Claude

| Place | What it is | Best for |
|---|---|---|
| **claude.ai** (web) | Claude in your browser | Any computer, nothing to install |
| **Desktop app** | Claude for Windows and Mac | Longer work sessions, files on your computer |
| **Mobile app** | Claude for iPhone and Android | Questions on the go, photos, voice |
| **Claude Code** | Claude as a coding agent in your terminal, editor or browser | Programming (lesson 19) |
| **The Claude API** | Claude inside apps you build | Developers (lesson 20) |

Always install from the official website or the official app store listing (lesson 7): fake "Claude" apps exist.

## Plans in plain English

Anthropic offers a **free plan** and several **paid plans** (for individuals, heavier users, teams and organisations). Instead of memorising prices, which change, know what paid plans generally add:

- **More usage** before you hit limits.
- **Access to the most capable models** and features like Research.
- **Team and admin features** for schools and companies.

The free plan is enough for this whole path. If your school or employer provides Claude, use their account and follow their rules: work and education plans often have different privacy terms (lesson 7).

## A tour of the Claude screen

The screen follows the same layout you learned in lesson 8:

```mermaid
flowchart TB
    subgraph C["Claude"]
      direction LR
      L["Left sidebar:<br/>New chat · Chats · Projects ·<br/>Artifacts · Settings"]
      M["Centre:<br/>your conversation"]
      B["Message box:<br/>+ (files, tools, connectors) ·<br/>model picker · style · voice"]
    end
```

Key controls:

| Control | Use it to… |
|---|---|
| **New chat** | Start fresh for a new topic |
| **+ / attach** | Upload files and photos, turn on tools like web search |
| **Model picker** | Choose a faster or more capable model |
| **Style** | Change how Claude writes (concise, explanatory, formal, or your own) |
| **Projects** | Group chats, files and instructions for one subject (lesson 16) |
| **Settings** | Profile preferences, memory, privacy controls, connectors |

## How Claude handles your data

Check **Settings → Privacy** (exact names may vary) to see and change:

- whether your chats can be used to **improve Claude**;
- **memory**: what Claude remembers about you across chats (lesson 16);
- options to **delete** chats, or use chats that aren't saved to your history.

Anthropic's **Privacy Center** explains the current rules (link below). If you're on a school or work plan, your organisation's settings may override yours.

:::lab Try it: Which Claude feature?
Open the [Which Claude Feature? lab](#/labs/ai-claudepicker). You get twelve real student situations. Match each one to the best Claude tool (a plain chat, a Project, an Artifact, Research, Claude Code and more). You'll learn the rest of these features over the next lessons, so try it now, then again at the end of the module.
:::

## Your first Claude session

Try this in claude.ai or the app:

1. Start a **new chat** and ask: *"I'm new to Claude. In a short table, show me 5 ways a student can use you, with one example prompt for each."*
2. Open the **model picker** and read the descriptions. Which is the default?
3. Try the **Style** menu: ask the same question in "Concise" and in "Explanatory" style and compare.
4. Find **Settings → Privacy** and look at the options.

:::challenge Test yourself
You need a quick one-line definition of "photosynthesis" while revising on your phone. Which Claude tier fits best, and why?

<details><summary>Show answer</summary>A fast tier such as <strong>Haiku</strong>, or simply the app's default. It's a short, simple question, so you don't need the most capable model; speed matters more.</details>
:::

:::challenge Name check
What's the difference between Anthropic, Claude and Claude Code?

<details><summary>Show answer</summary><strong>Anthropic</strong> is the company. <strong>Claude</strong> is its family of AI models and the assistant app. <strong>Claude Code</strong> is a specific product that uses Claude as a coding agent that can read and edit code and run commands.</details>
:::

## Key terms

- **Anthropic**: the AI safety company that makes Claude.
- **Model family / tier**: Claude's versions by size and speed: Haiku, Sonnet, Opus and Fable.
- **Model picker**: the menu where you choose which Claude model answers.
- **Style**: a setting that changes how Claude writes.
- **Constitution**: the written principles Anthropic uses to shape Claude's behaviour.

???refs
- [Anthropic Academy](https://anthropic.skilljar.com/) — free official courses, including Claude 101 for everyday Claude use (certificate on completion).
- [Claude Help Center](https://support.claude.com/) — current, official guides to every Claude feature and plan.
- [Anthropic Privacy Center](https://privacy.anthropic.com/) — how your Claude data is used and your choices.
- [Claude's Constitution](https://www.anthropic.com/news/claudes-constitution) — the principles Anthropic uses to train Claude.
???

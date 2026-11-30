# Your prompt toolkit: templates for everyday tasks

You now know the six ingredients, how to use examples and format, how to get careful reasoning, and how to fix weak answers. This final prompting lesson turns all of that into a **toolkit of reusable templates** you can copy, fill in, and use with Claude, ChatGPT or any other assistant. It also introduces **custom instructions**, which let you set your preferences once instead of typing them every time.

## How to use a template

Each template has `[SQUARE BRACKETS]` for the parts you fill in. Copy it, replace the brackets, and send. Then steer with follow-ups as usual (lesson 12).

```mermaid
flowchart LR
    T["Pick a template"] --> F["Fill in the [brackets]<br/>with your details"] --> S["Send"] --> C["CHECK the answer<br/>and steer"]
```

## Learning and studying

**Explain a topic**
```text
You are a patient tutor. Explain [TOPIC] to me. I'm [AGE/LEVEL] and I already
understand [WHAT YOU KNOW], but I'm confused about [WHAT CONFUSES YOU].
Use [NUMBER] short bullet points and one everyday example. Then ask me one
question to check I understood.
```

**Quiz me**
```text
Quiz me on [TOPIC] using only the notes below. Ask one question at a time,
wait for my answer, and give brief feedback. After [NUMBER] questions, tell me
what to review.

<notes>
[PASTE NOTES]
</notes>
```

**Check my work (without doing it for me)**
```text
Here is my [ESSAY PARAGRAPH / MATHS WORKING / CODE]. Don't rewrite it.
Point out the [NUMBER] most important problems, say exactly where each one is,
and give me a hint for fixing it myself.
```

## Writing

**Draft a message**
```text
Help me write a [EMAIL / MESSAGE] to [WHO] about [WHAT]. Context: [BACKGROUND].
Tone: [POLITE / FRIENDLY / FORMAL]. Keep it under [NUMBER] words, include a
clear subject line, and end with [WHAT YOU WANT THEM TO DO].
Ask me any questions you need first.
```

**Improve my writing**
```text
Improve the clarity of the text below for [AUDIENCE] without changing its
meaning or making it sound like a different person wrote it. List the
3 biggest changes you made and why.

"""
[PASTE TEXT]
"""
```

## Understanding and research

**Summarise**
```text
Summarise the text below for [AUDIENCE] in [NUMBER] bullet points, then list
[NUMBER] key terms with one-line definitions. Use only information from the text.

"""
[PASTE TEXT]
"""
```

**Compare options**
```text
Compare [OPTION A], [OPTION B] and [OPTION C] for [MY SITUATION].
Make a table with columns: option, main benefit, main drawback, cost, best for.
Then tell me which questions I should answer to decide.
```

**Research starter (with web search on)**
```text
Search the web for reliable sources on [QUESTION]. Give me [NUMBER] sources
with links, what each says in one sentence, and how trustworthy each type of
source is. Only include sources you actually found.
```

## Planning and everyday life

**Make a plan**
```text
Help me plan [GOAL] by [DEADLINE]. I have [TIME AVAILABLE] and these limits:
[LIMITS]. Give me a step-by-step plan in a table (step, what to do, time needed),
hardest parts first. Then ask what might get in the way.
```

**Explain code (preview of later modules)**
```text
I'm a beginner. Explain what this code does, line by line, in plain English.
Then tell me one thing I could change to experiment with it safely.

[PASTE CODE]
```

:::lab Try it: Prompt Builder, challenge round
In the [Prompt Builder lab](#/labs/ai-promptbuilder), complete two different scenarios with a strong prompt. Try starting from one of the templates above and adapting it.
:::

## Custom instructions: set it once

Typing "I'm a 15-year-old student, explain simply, use British English" every time gets tiring. Both major assistants let you save lasting preferences that get added to the context of every new chat (remember lesson 5: this is just text the app adds to the desk).

| App | Where to find it (names change, so check the help centre) | What to put there |
|---|---|---|
| **Claude** | Profile/settings preferences, plus per-**Project** instructions | Your level, preferred style, language, what you're studying |
| **ChatGPT** | **Personalisation** / custom instructions, plus per-**Project** instructions | The same: who you are and how you like answers |

A good set of custom instructions for a student:

```text
About me: I'm a 15-year-old student in [COUNTRY] studying [SUBJECTS] for
[EXAM]. I'm a beginner in programming.

How to answer: Explain simply first, then add detail if I ask. Use short
paragraphs and bullet points. Use [BRITISH / AMERICAN] English. When I ask
for help with homework, guide me with questions and hints instead of giving
full answers. If you're not sure about a fact, say so.
```

:::warn Keep private details out
Custom instructions are saved to your account and included in every chat. Never put passwords, your address, or other private details in them (lesson 7).
:::

**Projects** (in both Claude and ChatGPT) go further: a workspace with its own instructions and files, for example a "Biology revision" project with your notes uploaded and instructions to quiz you. You'll set these up step by step in the Claude and ChatGPT modules.

## Build your own prompt library

Keep a note (on your phone, in a document, or in the app itself) with the prompts that worked best for you. Over time, you'll build a personal toolkit that saves you hours. Anthropic and OpenAI both publish example prompt libraries you can borrow ideas from (see the links below).

:::challenge Test yourself
What is the difference between a prompt and custom instructions?

<details><summary>Show answer</summary>A <strong>prompt</strong> is what you type for one task in one chat. <strong>Custom instructions</strong> are lasting preferences saved in your settings that the app adds to every new chat automatically.</details>
:::

:::challenge Use a template
Fill in the "Make a plan" template for a real goal of yours (a test, a project, learning a skill). Which brackets were hardest to fill, and why?

<details><summary>Show a hint</summary>Most people find <em>limits</em> and <em>time available</em> hardest, because they haven't thought about them. That's exactly why the template asks: those details turn a generic plan into one you can actually follow.</details>
:::

## Key terms

- **Prompt template**: a reusable prompt with blanks to fill in.
- **Custom instructions / preferences**: saved settings that add your preferences to every chat.
- **Project**: a workspace in Claude or ChatGPT with its own instructions and files.
- **Prompt library**: your personal collection of prompts that work.

???refs
- [Anthropic: Prompt library](https://platform.claude.com/docs/en/prompt-library/library) — Anthropic's collection of example prompts for many tasks.
- [Anthropic: Best practices for prompt engineering](https://claude.com/blog/best-practices-for-prompt-engineering) — Anthropic's practical prompting tips for everyday Claude users.
- [OpenAI: Best practices for prompt engineering](https://help.openai.com/en/articles/6654000-best-practices-for-prompt-engineering-with-the-openai-api) — OpenAI's prompting tips.
- [Claude Help Center](https://support.claude.com/) and [ChatGPT Help Center](https://help.openai.com/) — current steps for custom instructions, preferences and Projects.
???

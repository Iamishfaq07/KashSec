# What a prompt is: the six-ingredient recipe

A **prompt** is simply what you type to an AI. You have already sent a few in Module 1. This module teaches you to write prompts that get useful answers the *first* time, instead of after five frustrated retries. The good news: you don't need tricks or magic words. Good prompting is mostly clear communication, the same skill that makes you good at explaining a task to a classmate.

## Why the prompt matters so much

Remember from lesson 4: the model predicts its reply from everything you write. A vague prompt leaves it guessing what you want, so it falls back on the most generic, average answer. A clear prompt narrows the possibilities to the answer you actually need.

```mermaid
flowchart LR
    V["Vague prompt:<br/>'Tell me about volcanoes'"] --> G["Model guesses:<br/>who? how long? what level?"] --> A1["Generic encyclopedia answer"]
    C["Clear prompt:<br/>who, what, why, format"] --> F["Model knows the target"] --> A2["The answer you needed"]
```

Both Anthropic and OpenAI give the same first piece of advice in their official prompting guides: **be clear and specific**. Anthropic suggests a useful test: imagine handing your prompt to a smart new classmate who knows nothing about your situation. Could they do the task well from your words alone? If not, the AI can't either.

## The six ingredients

Most great prompts contain some mix of these six ingredients. You don't need all six every time, but the more the answer matters, the more you should include.

| Ingredient | Question it answers | Example |
|---|---|---|
| **1. Role** | Who should the AI act as? | "You are a patient chemistry tutor." |
| **2. Task** | What exactly should it do? | "Explain why ice floats on water." |
| **3. Context** | Who is it for, and why? | "I'm 14 and have a test on Friday. I understand atoms but not hydrogen bonds." |
| **4. Format** | What should the answer look like? | "Use 5 short bullet points, then one everyday example." |
| **5. Examples** | What does good look like? | "Explain it the way this explains density: …" |
| **6. Constraints** | What are the rules or limits? | "Under 150 words. No formulas. Don't use the word 'polarity'." |

Here is the same request written twice:

> **Weak:** explain ice floating

> **Strong:** You are a patient chemistry tutor. Explain why ice floats on water. I'm 14, I have a test on Friday, and I understand atoms but not hydrogen bonds. Use 5 short bullet points, then one everyday example. Keep it under 150 words and avoid formulas.

The strong version takes 20 seconds longer to write and saves several rounds of "simpler please", "shorter", "I'm only 14".

:::lab Try it: Prompt Builder
Open the [Prompt Builder lab](#/labs/ai-promptbuilder). Pick a scenario, write a prompt, and watch a checklist light up as you add each ingredient. Then compare your prompt with a model answer.
:::

## Ingredient tips

**Role.** Giving the AI a role sets its tone and expertise level: "a friendly librarian", "a strict exam marker", "a travel agent for students on a budget". Anthropic's guide notes that a role is one of the simplest ways to improve answers.

**Task.** Start with a clear action verb: *explain, summarise, compare, list, rewrite, translate, plan, check, quiz me on*. If you have several tasks, number them.

**Context.** This is the ingredient beginners forget most. The AI doesn't know your age, your level, your deadline, your teacher's rules, or what you already tried. Tell it. OpenAI's guide puts it simply: the more relevant detail you give, the less the model has to guess.

**Format.** Say the shape you want: bullet points, a table, a numbered plan, a short paragraph, an email, flashcards. Say the length: "3 sentences", "under 200 words", "one page".

**Examples.** Showing beats telling. One example of the style you like is often worth a paragraph of description. Lesson 10 covers this in depth.

**Constraints.** Rules and limits: word counts, things to avoid, the reading level, "only use the article I pasted". OpenAI's guide adds a useful tip: say what **to do**, not only what not to do. "Use simple everyday words" works better than "don't be complicated".

## Separate instructions from material

When you paste in something for the AI to work on (an article, your notes, an email), make it obvious which part is your instruction and which part is the material. Both companies recommend this.

```text
Summarise the article below in 3 bullet points for a 12-year-old.

"""
(paste the article here)
"""
```

Anthropic's guides also show using simple tags, which Claude handles especially well:

```text
Summarise the text in <article> tags in 3 bullet points.

<article>
(paste the article here)
</article>
```

Either way, the AI can clearly see where your instructions end and the material begins.

## The bigger picture: AI Fluency's 4Ds

Anthropic Academy's free **AI Fluency** course (created with researchers Rick Dakan and Joseph Feller) describes four skills for working with AI. Prompting is one of them, and the other three are just as important:

```mermaid
flowchart LR
    D1["Delegation<br/>Should AI do this task?<br/>Which parts stay with me?"] --> D2["Description<br/>Explain clearly what I want<br/>(this lesson!)"]
    D2 --> D3["Discernment<br/>Is the answer actually good?<br/>(lesson 6's CHECK routine)"]
    D3 --> D4["Diligence<br/>Am I being honest and responsible<br/>about how I used it?"]
    D4 -.-> D1
```

This module focuses on **Description**, but keep the other three in mind every time. A beautifully written prompt for a task you shouldn't hand to AI (like writing an essay you must write yourself) is still a bad idea.

:::tip Talk naturally
You don't need special keywords or capital letters. Write the way you would brief a helpful, very well-read classmate. Polite, plain sentences work perfectly.
:::

:::challenge Test yourself
Which ingredients are missing from this prompt? *"Write a speech about climate change."*

<details><summary>Show answer</summary>Almost everything except the task: no <strong>context</strong> (who is the audience? school assembly? how old?), no <strong>format</strong> (how long? how many minutes?), no <strong>role</strong>, no <strong>constraints</strong> (tone? facts to include?), no <strong>examples</strong>. A better version: "Help me draft a 2-minute speech for my school assembly (ages 11–16) about one thing students can do about climate change. Hopeful, not scary. Ask me 3 questions first so the speech sounds like me."</details>
:::

:::challenge Improve it
Rewrite *"help with my email"* using at least four ingredients.

<details><summary>Show a model answer</summary>"You are a polite, professional writing assistant (role). Improve the email below so it's clear and friendly (task). It's to my manager asking for Friday off for a family event; I've worked here 3 months (context). Keep it under 100 words with a clear subject line (format and constraints). Email: """…"""".</details>
:::

## Key terms

- **Prompt**: the instructions and material you give an AI.
- **Role**: who you ask the AI to act as.
- **Context**: background about you, your audience and your goal.
- **Format**: the shape and length of the answer.
- **Constraints**: rules and limits the answer must follow.
- **Delimiters**: markers such as `"""` or `<article>` tags that separate instructions from pasted material.
- **AI Fluency (4Ds)**: Anthropic Academy's framework of Delegation, Description, Discernment and Diligence.

???refs
- [Anthropic: Prompt engineering overview](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview) — Anthropic's official prompting guide for Claude.
- [Anthropic: Be clear and direct](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/be-clear-and-direct) — the "brief a new colleague" approach in detail.
- [OpenAI: Best practices for prompt engineering](https://help.openai.com/en/articles/6654000-best-practices-for-prompt-engineering-with-the-openai-api) — OpenAI's short list of prompting tips, including separating instructions from context.
- [Anthropic: AI Fluency framework](https://www.anthropic.com/ai-fluency/overview) — the 4Ds of Delegation, Description, Discernment and Diligence.
???

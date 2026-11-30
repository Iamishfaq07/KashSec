# Show, don't just tell: examples and output formats

In the last lesson you met the six ingredients of a good prompt. Two of them are so powerful that they get their own lesson: **examples** and **format**. Together they let you control not just *what* the AI says, but exactly *how* it says it.

## Why examples work so well

Describing a style in words is hard. "Make it fun but not silly, short but complete" can mean ten different things. Showing one example removes the guesswork, because the model is excellent at continuing patterns (that is what next-word prediction is).

Prompting with examples has a name you will see in guides:

| Name | Meaning | When to use |
|---|---|---|
| **Zero-shot** | No examples, just instructions | Simple, common tasks |
| **One-shot** | One example | You want a particular style or layout |
| **Few-shot** (or multishot) | Two to five examples | You need consistent results across many items |

Anthropic's guide calls examples one of the most reliable ways to get the exact format and tone you want, and recommends making them **varied** (so the AI doesn't copy one example too closely) and **clearly marked** as examples.

### A few-shot example

Say you want vocabulary flashcards in a consistent style:

```text
Make flashcards for the science words I give you. Follow the style of
these examples exactly.

<example>
Word: evaporation
Simple meaning: when a liquid turns into a gas, like a puddle drying in the sun
Memory hook: "E-VAPOUR-ation", it becomes vapour
</example>

<example>
Word: friction
Simple meaning: the force that slows things down when they rub together
Memory hook: rub your hands fast and feel them warm up
</example>

Now make flashcards for: condensation, gravity, photosynthesis.
```

The AI will match the three-line layout, the simple language and the memory-hook idea, without you ever describing them.

```mermaid
flowchart LR
    E["2 clear examples"] --> P["Model spots the pattern:<br/>3 lines, simple words,<br/>a memory hook"] --> O["New cards that<br/>match exactly"]
```

:::tip Use your own past work as the example
If you liked an answer the AI gave you last week, paste it in as the example: "Do the same for chapter 4, in exactly this style." It is the fastest way to get consistency.
:::

## Controlling the format

Asking for a specific format makes answers easier to read and easier to use. Some formats that work well with every major assistant:

| Ask for… | Good for |
|---|---|
| "a table with columns X, Y, Z" | Comparing options, revision summaries |
| "a numbered step-by-step plan" | Instructions, study plans, recipes |
| "5 bullet points, one line each" | Quick summaries |
| "flashcards: question / answer" | Revision |
| "an email with a subject line" | Writing to teachers, employers |
| "a short paragraph, then 3 key terms in bold" | Notes |
| "a mind-map outline with headings and sub-points" | Planning essays or projects |
| "JSON with these fields: …" | Data for spreadsheets or code (later modules) |

### Length

Be specific about length. "Short" means different things to different people. Better:

- "In exactly 3 sentences."
- "Under 100 words."
- "About one page."
- "Explain in a way I could say out loud in 30 seconds."

Models don't count words perfectly, so treat word limits as approximate, but they will get close.

### Reading level and tone

Two more format dials you can turn:

- **Reading level:** "Explain it to a 10-year-old", "for a beginner", "at university level".
- **Tone:** friendly, formal, encouraging, neutral, persuasive, funny.

```mermaid
flowchart TB
    T["Same topic: photosynthesis"] --> A["'For a 7-year-old, playful'<br/>Plants are like tiny chefs<br/>cooking with sunlight!"]
    T --> B["'For a GCSE exam, precise'<br/>Light energy is absorbed by<br/>chlorophyll in chloroplasts…"]
    T --> C["'As a 30-second TikTok script'<br/>POV: you're a leaf and it's<br/>lunchtime…"]
```

:::lab Try it: Prompt Builder, format round
Back in the [Prompt Builder lab](#/labs/ai-promptbuilder), choose the **flashcards** scenario. Add an example card and a clear format and watch the Examples and Format ingredients light up.
:::

## Giving reference material

A special kind of example is **reference text**: material you want the answer based on. OpenAI's guide lists "provide reference text" as one of its core strategies, because it greatly reduces made-up answers (lesson 6).

```text
Using ONLY the notes in <notes> tags, write 5 quiz questions with answers.
If the notes don't cover something, don't include it.

<notes>
(paste your class notes)
</notes>
```

This keeps the AI focused on *your* course material instead of general knowledge that might not match what your teacher taught.

## Common mistakes

| Mistake | Problem | Fix |
|---|---|---|
| Only one very specific example | The AI copies it too closely (same topic, same words) | Use 2–3 varied examples |
| Examples that break your own rules | The AI follows the example, not the rule | Make sure examples obey every instruction |
| Mixing examples into the instructions | The AI can't tell what's an example | Mark them with tags or headings |
| "Make it look nice" | Too vague | Name the exact format: table, bullets, headings |

:::challenge Test yourself
You asked for "a short summary" and got four paragraphs. Rewrite the request so this can't happen.

<details><summary>Show answer</summary>Specify the format and length exactly, for example: "Summarise this in <strong>3 bullet points, one sentence each</strong>, under 60 words in total."</details>
:::

:::challenge Few-shot or zero-shot?
You need 30 history dates turned into quiz cards that all look identical. Which approach, and why?

<details><summary>Show answer</summary><strong>Few-shot.</strong> Two or three example cards show the exact layout, so all 30 come out consistent. With zero-shot, the style may drift from card to card.</details>
:::

## Key terms

- **Zero-shot / one-shot / few-shot**: prompting with no, one, or several examples.
- **Reference text**: material you provide for the AI to base its answer on.
- **Output format**: the shape of the answer: table, bullets, email, JSON and so on.
- **Reading level**: how simple or advanced the language should be.

???refs
- [Anthropic: Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/be-clear-and-direct) — Anthropic's guide, including using examples and structuring prompts with tags.
- [OpenAI: Best practices for prompt engineering](https://help.openai.com/en/articles/6654000-best-practices-for-prompt-engineering-with-the-openai-api) — shows how to articulate the output format through examples.
- [Anthropic prompt engineering interactive tutorial](https://github.com/anthropics/prompt-eng-interactive-tutorial) — free chapters with exercises, including one on using examples.
???

# Fixing bad answers: follow-ups, critique and refine

Even with a great prompt, the first answer is often only 70% of what you wanted. Skilled AI users don't give up or start over. They **diagnose** what's wrong and **steer**. This lesson gives you a toolkit for turning a disappointing answer into a good one, plus a way to get the AI to improve its own work.

## Treat it as a conversation, not a vending machine

A vending machine gives you one fixed item. A conversation lets you adjust. The best results come from a loop:

```mermaid
flowchart LR
    A["Ask"] --> R["Read the answer"]
    R --> D{"What's wrong?"}
    D -->|"Nothing"| U["Use it<br/>(after checking)"]
    D -->|"Something"| S["Steer with a<br/>specific follow-up"]
    S --> R
```

The key word is **specific**. "Make it better" gives the AI nothing to work with. "The second paragraph is too technical; rewrite it for a 12-year-old" does.

## Diagnose, then fix

Most disappointing answers fall into a few types. Match the problem to the fix:

| Problem with the answer | Likely cause | Follow-up that fixes it |
|---|---|---|
| Too long / too short | No length given | "Cut this to 5 bullet points." / "Expand point 3 with an example." |
| Too hard / too simple | No context about you | "I'm a beginner; explain the jargon." / "I already know the basics; go deeper." |
| Wrong focus | Task too vague | "I meant X, not Y. Focus only on X." |
| Generic and bland | No context or examples | "Make it specific to a Year 10 student with exams in two weeks." |
| Wrong format | Format not specified | "Put this in a table with columns: term, meaning, example." |
| Wrong tone | Tone not specified | "Make it friendlier and less formal." |
| Possibly made up | Specific facts or sources | "Which of these facts are you least sure about? Give sources I can check." |
| Ignored an instruction | Instruction buried or long chat | Repeat the instruction clearly, or edit your original message |

:::tip Edit instead of piling on
If you realise your *first* message was the problem, use the **edit** button on it (lesson 8) rather than adding corrections. That gives the AI a clean context with your improved prompt, instead of a messy history of fixes.
:::

## Ask the AI to critique itself

A powerful technique: ask the AI to review its own answer as a strict critic. It often spots weaknesses it didn't avoid the first time.

> Review your answer above as a strict teacher would. List its 3 biggest weaknesses, then write an improved version that fixes them.

Variations:

- "What would a sceptical expert say is missing or wrong here?"
- "Check this against my original instructions. Which ones did you not follow?"
- "Rate this answer from 1 to 10 for clarity for a 14-year-old, explain the score, then improve it."

```mermaid
flowchart LR
    D1["Draft answer"] --> C["Critique:<br/>3 weaknesses"] --> D2["Improved answer"]
    D2 -.->|"repeat if needed"| C
```

This works because spotting problems in existing text is often easier than avoiding them while writing.

:::warn Critique doesn't replace checking
An AI critiquing itself can still miss false facts, or "fix" a correct fact into a wrong one. Self-critique improves clarity, structure and completeness. For facts, you still need the CHECK routine from lesson 6.
:::

## Compare answers

Because every reply is a bit different (lesson 4), you can use that to your advantage:

- **Regenerate** two or three times and pick the best version, or combine the best parts.
- Ask for **alternatives**: "Give me 3 different versions: formal, friendly, and very short."
- Ask a **second assistant** (for example, check a Claude answer in ChatGPT or the other way round). If they disagree on a fact, that's a sign to check a reliable source.

## Push back, but carefully

If you think the AI is wrong, say so and give your reason: "I think the answer is 24, because the train stops twice. Can you recheck?"

But remember **sycophancy** from lesson 6: models sometimes agree with you just because you pushed back. If it instantly switches answer, ask: "Explain step by step why your new answer is correct and the old one was wrong." If the reasoning doesn't hold up, check an independent source.

## When to start over

Sometimes a fresh start is better than more steering:

- The chat has wandered through many topics.
- You've corrected the same thing several times and it keeps coming back.
- You now know exactly what you want and can write one clear prompt.

A handy trick: ask "Summarise what we've decided so far in 5 bullet points", then paste that summary into a **new chat** with your improved prompt.

## Discernment: judging the final result

AI Fluency's third D, **Discernment**, is about judging AI output. Before you use an answer, run through three quick questions:

| Ask yourself | Example of a problem |
|---|---|
| **Is the content right?** (product) | A date is wrong; a step is missing |
| **Was the reasoning sound?** (process) | It assumed something you never said |
| **Is it right for the audience?** (performance) | Perfect content, but far too advanced for your class |

:::lab Try it: Prompt Doctor
In the [Prompt Doctor lab](#/labs/ai-promptfix), each case shows a prompt and the disappointing answer it produced. Pick the real cause, then read the follow-up or rewritten prompt that fixes it.
:::

:::challenge Test yourself
You asked for help writing a cover letter and got something stiff and generic. Write a follow-up that would actually improve it.

<details><summary>Show a model answer</summary>"This sounds generic. Make it more personal: I volunteered at a coding club for 2 years and I love explaining things to beginners. Use a warmer, confident tone, keep it under 250 words, and cut the phrase 'I am writing to apply'." It names the problem, adds context and sets format rules.</details>
:::

:::challenge Spot the risk
You told the AI its maths answer was wrong (it wasn't). It immediately apologised and changed its answer to yours. What happened, and what should you do?

<details><summary>Show answer</summary>That is <strong>sycophancy</strong>: agreeing with the user under pressure. Ask it to explain step by step which answer is correct and why, and verify the maths yourself or with a calculator.</details>
:::

## Key terms

- **Follow-up**: a message that steers the previous answer.
- **Self-critique**: asking the AI to review and improve its own answer.
- **Regenerate**: getting a fresh version of the same reply.
- **Sycophancy**: an AI agreeing with you under pressure even when you are wrong.
- **Discernment**: judging whether AI output and reasoning are actually good.

???refs
- [Anthropic: AI Fluency framework](https://www.anthropic.com/ai-fluency/overview) — the Discernment competency: judging AI products, processes and performance.
- [Anthropic Academy: AI Fluency, Framework & Foundations](https://anthropic.skilljar.com/ai-fluency-framework-foundations) — the free course that teaches the 4Ds in depth.
- [OpenAI Academy](https://academy.openai.com/) — OpenAI's free courses on getting better results from ChatGPT.
???

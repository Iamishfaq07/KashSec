# AI as your study buddy (without cheating yourself)

AI can be the best tutor you've ever had: endlessly patient, available at midnight, happy to explain the same thing five different ways. It can also quietly stop you learning anything if it just hands you answers. The difference is entirely in how you prompt it. This lesson gives you study techniques backed by learning science, and the exact prompts to use them.

## The golden rule: make the AI make *you* think

Learning happens when **your** brain does the work: recalling, explaining, practising, correcting mistakes. An AI that writes your answers does that work *for* you, so you learn nothing (and may break your school's rules). An AI that quizzes, questions and checks you makes your brain do more work, so you learn faster.

```mermaid
flowchart LR
    subgraph B["AI does the work"]
      Q1["Homework question"] --> A1["AI writes the answer"] --> L1["You copy it<br/>→ learn almost nothing"]
    end
    subgraph G["You do the work"]
      Q2["Homework question"] --> T["AI asks you questions,<br/>gives hints, checks you"] --> L2["You work it out<br/>→ you actually learn"]
    end
```

Both Anthropic and OpenAI have built study features around this idea: Claude has a **learning mode** in some settings that guides you with questions instead of giving answers, and ChatGPT has a **study mode** that works similarly. Names and availability change, so look for them in your app. You can also get the same effect with the prompts below.

## Five study techniques with prompts

### 1. The Socratic tutor

The AI asks you questions that lead you to the answer, instead of telling you.

> Act as a Socratic tutor. I'm learning why the seasons happen. Don't explain it to me. Ask me one question at a time to help me figure it out myself, and give a small hint only if I'm stuck.

### 2. Retrieval practice (quiz me)

Recalling information from memory is one of the most effective ways to learn. Use AI to test you.

> Quiz me on the causes of World War I. Ask one question at a time, wait for my answer, tell me if I'm right, and explain briefly if I'm wrong. Mix easy and hard questions. At the end, tell me which topics I should review.

### 3. The Feynman technique (teach it back)

If you can explain it simply, you understand it. Use AI as your audience.

> I'm going to explain how vaccines work as if you're a 10-year-old. After my explanation, point out anything I got wrong, anything I left out, and any jargon a 10-year-old wouldn't understand.

### 4. Explain it differently

When a textbook explanation doesn't click, ask for another angle.

> I don't understand electric current. Explain it three ways: (1) with a water analogy, (2) with a crowd of people analogy, (3) with a simple diagram described in words. Then ask me which one made the most sense.

### 5. Spaced practice and planning

Studying a little over many days beats cramming.

> My biology exam is in 14 days. Topics: cells, digestion, respiration, ecosystems. I can study 40 minutes a day. Make a plan that revisits each topic at least 3 times with growing gaps between reviews, and puts practice questions before re-reading.

:::tip Combine with KashSec's own tools
This course already has **flashcards with spaced review** (the Flashcards page) and **practice tasks**. Use AI to generate extra questions on what confuses you, then use the course's flashcards to keep reviewing over time.
:::

## Getting feedback on your own work

Asking for feedback (not rewriting) is usually allowed and very valuable, but check your teacher's rules first.

> Here's my essay paragraph. Don't rewrite it. Give me 3 specific ways to improve it, ranked by importance, and point to the exact sentence for each.

> Here's my solution to the maths problem. Check each step. If there's a mistake, tell me which line it's on but don't correct it. I want to fix it myself.

## Turning notes into study material

You can paste your own class notes and ask for:

| Ask for | Prompt idea |
|---|---|
| Flashcards | "Turn these notes into 10 question/answer flashcards in a table." |
| Practice test | "Write a 10-question multiple-choice test from these notes, with answers at the end." |
| Summary sheet | "Make a one-page revision sheet with headings, key terms in bold, and one example per topic." |
| Gaps | "What important questions about this topic do my notes NOT answer?" |

Ask it to use **only your notes** (lesson 10), so the questions match what your teacher actually taught.

:::lab Try it: Prompt Builder, study round
In the [Prompt Builder lab](#/labs/ai-promptbuilder), pick the **study plan** scenario and write a prompt that turns the AI into a tutor, not an answer machine.
:::

## Honesty rules to keep

- **Check the rules** for each class and assignment. Some allow AI for brainstorming but not writing; some ban it completely.
- **Be open** about how you used AI when asked. AI Fluency calls this **Diligence**: taking responsibility for your work and being transparent about AI's role.
- **Never submit AI writing as your own** where that isn't allowed.
- **Keep your own thinking first.** Try the problem before asking. Your first attempt, even if wrong, is where the learning starts.

:::challenge Test yourself
Your friend says: "I just paste my homework into ChatGPT and copy the answer. It's the same as studying." Explain the problem in one or two sentences.

<details><summary>Show answer</summary>Learning happens when <strong>your</strong> brain does the recalling and working out. Copying answers skips that, so you learn almost nothing and will struggle in tests (and it may break the rules). Using AI to quiz you or check your working makes you learn faster.</details>
:::

:::challenge Rewrite it
Turn this answer-machine prompt into a tutor prompt: *"Solve: 3x + 7 = 22"*.

<details><summary>Show a model answer</summary>"I'm learning to solve equations. For 3x + 7 = 22, don't give me the answer. Ask me what the first step should be, then guide me one step at a time. If I make a mistake, give me a hint, not the fix."</details>
:::

## Key terms

- **Socratic tutoring**: teaching by asking guiding questions.
- **Retrieval practice**: learning by recalling information from memory, for example in quizzes.
- **Feynman technique**: learning by explaining a topic simply to someone else.
- **Spaced practice**: reviewing material over increasing gaps of time.
- **Diligence**: taking responsibility for and being honest about how you used AI.

???refs
- [Anthropic Academy: AI Fluency for Students](https://anthropic.skilljar.com/ai-fluency-for-students) — Anthropic's free course on using AI to learn, honestly and effectively.
- [OpenAI Academy](https://academy.openai.com/) — includes OpenAI's free material on teaching and learning with ChatGPT.
- [Claude Help Center](https://support.claude.com/) and [ChatGPT Help Center](https://help.openai.com/) — check the current names and availability of learning and study modes.
???

# Claude, ChatGPT and friends: choosing the right AI for the job

You've now used Claude and ChatGPT from chat to code. A question every student asks: *which one is better?* The honest answer is: **it depends on the task, and it changes every few months.** This lesson gives you a fair way to compare AI assistants yourself, a map of the main options, and the questions that matter more than brand names.

## Why there's no permanent winner

AI companies release new models and features constantly. A model that leads on coding this month may be overtaken next month. Reviews and "leaderboards" go out of date quickly. So instead of memorising a winner, learn **how to test for yourself**.

```mermaid
flowchart LR
    T["Your real task"] --> A["Try it in two assistants<br/>with the same prompt"]
    A --> C["Compare with a checklist:<br/>accuracy · clarity · effort · cost"]
    C --> P["Pick the better one<br/>for THIS kind of task"]
    P -.->|"re-check every few months"| T
```

## The main assistants at a glance

| Assistant | Made by | Known for (generally) |
|---|---|---|
| **Claude** | Anthropic | Careful, clear writing and explanation; long documents; strong coding (Claude Code); Artifacts |
| **ChatGPT** | OpenAI | Huge feature set: images, voice, custom GPTs, deep research, Canvas, agent; Codex |
| **Gemini** | Google | Tight links with Google apps (Docs, Gmail, Drive) and Google Search |
| **Copilot** | Microsoft | Built into Windows, Edge and Microsoft 365 apps (Word, Excel, Teams) |
| **Open models** (e.g. Llama, Mistral and others) | Various | Can run on your own computer or servers; more control, more setup |

These are tendencies, not rules. Your school or workplace may also provide one of these with special privacy terms, and that's often the right default.

## A fair comparison in five steps

1. **Pick real tasks** you actually do: explaining a topic, checking an essay, writing code, planning revision.
2. **Use the same prompt** in each assistant (Module 2 skills), with similar settings (for example both with web search on, or both off).
3. **Judge with a checklist** (below), ideally without knowing which answer came from which app.
4. **Check facts** in both answers (CHECK routine, lesson 6). The more confident answer isn't always the correct one.
5. **Repeat a few times**: answers vary (lesson 4), so one try isn't enough.

### The comparison checklist

| Question | Score 1–5 |
|---|---|
| Is it **accurate**? (checked against a reliable source) | |
| Is it **clear** for my level? | |
| Did it **follow my instructions** (format, length, rules)? | |
| Did it **admit uncertainty** where it should? | |
| How much **fixing** did I need to do? | |
| Was it **safe and appropriate**? | |

## What matters more than the brand

| Factor | Why it matters |
|---|---|
| **Your school or work rules** | Some tasks or tools aren't allowed; approved tools may have better privacy terms |
| **Privacy settings and data terms** | Where your data goes and whether it trains models (lesson 7) |
| **The features you need** | Projects, Research, image creation, voice, coding agents, connectors to your apps |
| **Cost and limits** | Free plans differ in limits; paid plans in price and features |
| **Accessibility** | Voice, mobile apps, languages, screen-reader support |
| **Your skill** | A well-prompted "second-best" tool beats a badly prompted "best" one |

## Using more than one

Many people use two assistants deliberately:

- **Cross-checking**: ask both an important factual question. If they disagree, that's a signal to check a reliable source (lesson 12).
- **Strengths**: one for writing and explaining, another for images or a specific integration.
- **Second opinion on code**: have one review the other's code.

Keep the same safety habits everywhere: what you never paste (lesson 7) doesn't change between apps.

:::lab Try it: Capstone Planner
In the [Capstone Planner lab](#/labs/ai-capstoneplanner) you'll choose which assistant and approach to use for your final project, and justify it with this checklist.
:::

:::challenge Test yourself
Your friend says "Assistant X is the best AI, I read it on a leaderboard last year." What's wrong with relying on that?

<details><summary>Show answer</summary>Models change every few months, and leaderboards measure general tests, not <em>your</em> tasks. Test the assistants yourself on your real tasks with the same prompt, check the facts, and re-check from time to time.</details>
:::

:::challenge Make it fair
You compare two assistants, but you turned web search on for one and not the other. Why is that unfair?

<details><summary>Show answer</summary>One answer could use current sources and the other only training data, so you'd be comparing the <strong>settings</strong>, not the assistants. Use the same prompt and the same tools for both.</details>
:::

## Key terms

- **Leaderboard**: a public ranking of models on standard tests; useful but quickly out of date.
- **Blind comparison**: judging answers without knowing which tool produced them.
- **Open model**: a model whose weights are released so it can be run on your own hardware.
- **Cross-checking**: asking more than one assistant to catch errors.

???refs
- [Anthropic Academy](https://anthropic.skilljar.com/) and [OpenAI Academy](https://academy.openai.com/) — official free courses for each assistant.
- [Claude Help Center](https://support.claude.com/) and [ChatGPT Help Center](https://help.openai.com/) — current features and plans for comparison.
- [Anthropic: AI Fluency framework](https://www.anthropic.com/ai-fluency/overview) — Delegation and Discernment apply whichever assistant you choose.
???

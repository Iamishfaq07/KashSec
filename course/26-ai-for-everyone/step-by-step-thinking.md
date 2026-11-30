# Better reasoning: step by step, and one piece at a time

Some questions need more than a quick answer: a tricky maths problem, planning a project, deciding between options, debugging code. For these, *how* you ask can change whether the AI reasons carefully or rushes to a confident mistake. This lesson teaches three techniques that both Anthropic and OpenAI recommend: **giving the model time to think**, **breaking big tasks into steps**, and **letting the AI ask you questions first**.

## 1. Give the model time to think

Remember that a chatbot writes one token at a time. If it has to produce the final answer in the very first words, it gets no chance to work anything out. If it writes its reasoning first, each step becomes part of the context that the next step builds on.

```mermaid
flowchart LR
    subgraph R["Rushed"]
      Q1["Question"] --> A1["Answer immediately"] --> X1["Often wrong on<br/>tricky problems"]
    end
    subgraph S["Step by step"]
      Q2["Question"] --> W["Work through steps"] --> C["Check the steps"] --> A2["Answer"]
    end
```

This is often called **chain-of-thought** prompting. OpenAI's guide calls it "give the model time to think"; Anthropic's calls it "let Claude think". You can trigger it simply:

- "Think through this step by step before giving your answer."
- "First list what you know, then work out the answer."
- "Show your working, then give the final answer on its own line."

Many newer assistants also have a built-in **thinking** or **reasoning** mode (lesson 4). Turning it on does this automatically and often gives better results on hard problems. For simple questions it only makes the answer slower.

:::tip Work it out yourself first
For homework, try asking: "Don't tell me the answer. Check my working below step by step and tell me where my first mistake is." You still learn, and the AI's step-by-step checking is exactly what it is good at.
:::

## 2. Break big tasks into smaller ones

If you ask an AI to "plan, research, write and format my whole science project" in one prompt, it has to juggle everything at once, and quality drops. OpenAI's guide calls the fix "split complex tasks into simpler subtasks"; Anthropic calls it **prompt chaining**: one prompt per step, with each answer feeding the next.

```mermaid
flowchart LR
    P1["Prompt 1:<br/>Brainstorm 10 project ideas<br/>about renewable energy"] --> P2["Prompt 2:<br/>For my chosen idea,<br/>list the steps and materials"]
    P2 --> P3["Prompt 3:<br/>Help me plan a 2-week<br/>timetable for those steps"]
    P3 --> P4["Prompt 4:<br/>Check my finished report<br/>against the marking criteria"]
```

Benefits:

- **Better quality.** Each step gets the AI's full attention.
- **You stay in control.** You check and choose at every step, instead of receiving one giant answer you can't easily fix.
- **Easier to fix.** If step 2 is weak, you redo step 2 only.
- **You do the learning.** You make the decisions between steps, which is the part that builds your skills.

## 3. Let the AI ask you questions first

Often you don't know what context the AI needs. So ask it to interview you:

> I want help planning a birthday party for my 10-year-old sister. Before you suggest anything, ask me up to 5 questions you need answered. Ask them one at a time.

This flips the work: the AI figures out what's missing, and you just answer. It's especially useful for writing tasks (personal statements, speeches, emails), where the result should sound like *you*.

## 4. Ask for options, then choose

For decisions and creative work, ask for several options with pros and cons, then pick:

> Give me 3 different ways to start my essay on social media and teenagers: one with a statistic, one with a question, one with a short story. For each, say who it would appeal to.

You stay the decision-maker (the **Delegation** skill from AI Fluency), and you get to compare instead of accepting the first idea.

## Putting it together: a worked example

Here is how a student might tackle a difficult maths word problem:

| Step | Prompt |
|---|---|
| 1 | "Here's a word problem. Don't solve it. Just help me understand what it's asking, in simple words." |
| 2 | "OK, I think the first step is to find the total distance. Is that right? Don't give me the next step yet." |
| 3 | "Here's my full working. Check it step by step and tell me where the first mistake is, if any." |
| 4 | "Give me one similar practice problem with a different story, without the answer." |

Notice that the student does the thinking, and the AI acts as a careful tutor. That's the best way to use these techniques for learning.

:::lab Try it: Prompt Doctor
Open the [Prompt Doctor lab](#/labs/ai-promptfix). Six prompts got disappointing answers. Diagnose what each was missing (context, format, step-by-step thinking and more), then see the improved prompt.
:::

## When AI reasoning still goes wrong

Step-by-step reasoning reduces mistakes but doesn't remove them. The steps themselves can contain an error, and the AI can write convincing reasoning for a wrong answer. Keep using the CHECK routine from lesson 6, and for maths, **check the final answer yourself** or ask the AI to verify it a different way ("Now check your answer by working backwards").

:::challenge Test yourself
Why does asking the AI to "think step by step" often improve answers to tricky problems?

<details><summary>Show answer</summary>Because the model writes one token at a time, and each new token is predicted from everything written so far. Writing out the steps first gives it intermediate results to build on, instead of forcing it to jump straight to the final answer.</details>
:::

:::challenge Chain it
Break this into a prompt chain of at least three steps: *"Make me a revision plan for my history exam and quiz me on everything."*

<details><summary>Show a model answer</summary>1) "Here are the topics on my exam: … Group them into 4 themes and tell me which are usually hardest." 2) "I have 10 days and 45 minutes a day. Make a day-by-day plan, hardest themes first, with a review day at the end." 3) "Today is day 1: quiz me on theme 1 with 5 questions, one at a time, and wait for my answer each time."</details>
:::

## Key terms

- **Chain-of-thought**: asking the model to reason step by step before answering.
- **Thinking / reasoning mode**: a built-in setting that lets the model work through steps before replying.
- **Prompt chaining**: splitting a big task into a sequence of smaller prompts.
- **Clarifying questions**: questions the AI asks you to fill in missing context.

???refs
- [Anthropic: Prompt engineering overview](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview) — includes letting Claude think and chaining complex prompts.
- [OpenAI: Best practices for prompt engineering](https://help.openai.com/en/articles/6654000-best-practices-for-prompt-engineering-with-the-openai-api) — OpenAI's tips, which point to its full guide on splitting tasks and giving models time to think.
- [Anthropic prompt engineering interactive tutorial](https://github.com/anthropics/prompt-eng-interactive-tutorial) — free hands-on chapters, including step-by-step thinking and prompt chaining.
???

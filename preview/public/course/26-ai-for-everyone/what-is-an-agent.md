# What is an AI agent?

You've already met agents twice: **Claude Code** and **Codex** edit code on their own, and ChatGPT's **agent mode** browses the web for you. Module 5 explains how agents actually work, so you can use them wisely, build a simple one yourself, and keep them safe. This lesson starts with the big idea: what makes something an *agent* rather than just a chatbot.

## From answering to acting

```mermaid
flowchart LR
    subgraph CB["Chatbot"]
      Q1["Question"] --> A1["Answer"]
    end
    subgraph AG["Agent"]
      G["Goal"] --> T["Think: what next?"]
      T --> ACT["Act: use a tool"]
      ACT --> O["Observe the result"]
      O --> T
      O --> D["Done: report back"]
    end
```

A **chatbot** answers and stops. An **agent** is given a **goal**, then works in a **loop**: decide on the next step, use a **tool** to take it, look at the result, and decide again, until the goal is reached or it needs your help. Anthropic's guide to building agents describes them as systems where the model **directs its own process and tool use**, rather than following steps fixed in advance.

## The parts of an agent

| Part | What it is | Example (a homework-planner agent) |
|---|---|---|
| **Model** | The "brain" that decides | Claude or a GPT model |
| **Instructions** | Its role, goal and rules (system prompt) | "Plan the student's week; never submit work for them." |
| **Tools** | Functions it can call to act or look things up | read_calendar, list_homework, create_reminder |
| **Memory / context** | What it knows so far in the task | The plan so far, tool results |
| **Environment** | Where tools act | The student's calendar and to-do app |
| **Stopping rule** | When to finish or ask for help | "Ask before creating more than 10 reminders." |

The model never touches the world directly. It can only **ask** to use a tool; your program (or the app) decides whether to run it and passes back the result. That's the key to keeping agents safe (lesson 32).

## Workflows vs. agents

Not every AI system needs to be a fully independent agent. Anthropic's guide makes a useful distinction:

- **Workflows**: the steps are fixed by a programmer; the model fills in each step. Predictable and easy to test.
- **Agents**: the model decides the steps itself. Flexible, but less predictable and more expensive.

Some common **workflow patterns** (you've used several already):

| Pattern | How it works | You saw it in… |
|---|---|---|
| **Prompt chaining** | Step 1's output feeds step 2 | Lesson 11 |
| **Routing** | Sort the input, then send it to the right specialist prompt | A help desk sorting questions by subject |
| **Parallel work** | Several calls at once, then combine | Asking three reviewers, then merging their notes |
| **Orchestrator and workers** | One model splits a big job and hands parts to others | Research mode reading many sources |
| **Evaluator and optimiser** | One model drafts, another critiques, repeat | Self-critique in lesson 12 |

The guide's advice is worth remembering: **start with the simplest thing that works**. A single good prompt beats a workflow, and a workflow beats an agent, *unless* the task really needs the flexibility.

## How autonomous should an agent be?

```mermaid
flowchart LR
    L1["Suggests only<br/>(you do everything)"] --> L2["Acts, but asks<br/>before each step"] --> L3["Acts on safe steps,<br/>asks before risky ones"] --> L4["Acts alone,<br/>reports at the end"]
```

More autonomy saves time but raises risk. Good agents (and good settings) put **low-risk actions** (reading, searching, drafting) on autopilot and **high-risk actions** (sending, paying, deleting, publishing) behind a human "yes". You saw this with Claude Code's permission requests and ChatGPT agent asking you to take over for payments.

## Where you'll meet agents

- **Coding agents**: Claude Code, Codex (lessons 19 and 25).
- **Browsing agents**: ChatGPT agent mode, browser extensions that act on web pages.
- **Research agents**: Research and deep research modes.
- **Work agents**: assistants that read your email and calendar and take actions in connected apps.
- **Custom agents**: ones developers build with APIs, which you'll do in lesson 30.

:::lab Try it: Agent Loop Simulator
Open the [Agent Loop Simulator](#/labs/ai-agentloop). Step through an agent planning a student's study week, one think-act-observe cycle at a time. At key moments you decide whether to approve its tool calls, including one that a sneaky web page tried to trigger.
:::

## When is an agent the right choice?

Ask four questions (a short version of the checklist Anthropic gives developers):

1. **Is the task multi-step and hard to script in advance?** If not, use a prompt or a workflow.
2. **Is it worth the extra time and cost?** Agents make many model calls.
3. **Can the model actually do this well?** Test first.
4. **Can mistakes be caught and undone?** If an error would be costly or permanent, keep a human in the loop.

:::challenge Test yourself
What's the main difference between a chatbot and an agent?

<details><summary>Show answer</summary>A chatbot answers a question and stops. An agent pursues a <strong>goal</strong> in a <strong>loop</strong>: it decides on steps, uses <strong>tools</strong> to act, observes the results and continues until it's done or needs help.</details>
:::

:::challenge Workflow or agent?
A school wants every incoming email sorted into "absence", "homework question" or "other", then answered with a template. Agent or workflow?

<details><summary>Show answer</summary>A <strong>workflow</strong> (routing). The steps are known in advance and the same every time, so a predictable workflow is simpler, cheaper and easier to test than an agent.</details>
:::

## Key terms

- **Agent**: an AI system that pursues a goal by deciding its own steps and using tools in a loop.
- **Tool**: a function an agent can ask to use, such as search, read a file or send a message.
- **Agent loop**: think → act → observe, repeated.
- **Workflow**: a system where the programmer fixes the steps and the model fills them in.
- **Orchestrator**: a model that splits a job and hands parts to other models.
- **Autonomy**: how much an agent may do without asking a human.

???refs
- [Anthropic: Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) — Anthropic's guide to workflows, agents and when to use each.
- [Anthropic Academy](https://anthropic.skilljar.com/) — free courses, including building with the Claude API and agent skills.
- [OpenAI developer docs](https://developers.openai.com/) — OpenAI's guides to agents and tools.
???

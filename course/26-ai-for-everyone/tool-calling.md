# Tool calling: how AI uses tools

An agent is only as useful as its tools. But a language model can only produce text, so how does it "use" a calculator or "read" a calendar? The answer is **tool calling** (also called **function calling**), and it's the same basic idea at Anthropic, OpenAI and every other major AI company. This lesson shows exactly how it works.

## The trick: the model asks, your program does

The model never runs anything itself. Instead:

```mermaid
sequenceDiagram
    participant U as You
    participant P as Your program
    participant M as AI model
    U->>P: "What's 17% of 2,350?"
    P->>M: Question + list of available tools
    M-->>P: "Please call calculator with {expression: '0.17 * 2350'}"
    P->>P: Runs the calculator → 399.5
    P->>M: Tool result: 399.5
    M-->>P: "17% of 2,350 is 399.50."
    P-->>U: Shows the answer
```

1. Your program sends the user's message **plus a list of tools** the model may use.
2. If a tool would help, the model replies with a **tool call**: the tool's name and the inputs, as structured data.
3. **Your program** decides whether to run it, runs it, and sends back the **tool result**.
4. The model uses the result to continue, perhaps calling more tools, until it gives a final answer.

Because your program does the actual running, **you stay in control**: you can check inputs, refuse dangerous calls, or ask a human first.

## Describing a tool

A tool is described with three things: a **name**, a **description**, and an **input schema** (the inputs it accepts, written in a format called **JSON Schema**). Here's a tool for looking up a word in a student's glossary:

```json
{
  "name": "lookup_definition",
  "description": "Look up the definition of a science term in the student's own glossary. Use this whenever the student asks what a term means. Returns the definition, or 'not found'.",
  "input_schema": {
    "type": "object",
    "properties": {
      "term": {
        "type": "string",
        "description": "The science term to look up, e.g. 'osmosis'"
      }
    },
    "required": ["term"]
  }
}
```

| Part | Purpose |
|---|---|
| `name` | A short, clear identifier the model uses to call it |
| `description` | **The most important part**: tells the model *what* the tool does and *when* to use it |
| `input_schema` | The inputs: their names, types and which are required |

The model decides when to call a tool almost entirely from its **description**, so write it like a prompt (Module 2): clear, specific, with an example of when to use it. Both Anthropic's and OpenAI's docs stress this.

:::lab Try it: Tool Designer
Open the [Tool Designer lab](#/labs/ai-tooldesign). Design a tool by filling in its name, description and inputs, watch the JSON definition build itself, and check it against the rules for a tool an AI can use reliably.
:::

## What a tool call looks like

When the model wants to use the tool, its reply contains a structured block like this (Claude's format):

```json
{
  "type": "tool_use",
  "id": "toolu_01A...",
  "name": "lookup_definition",
  "input": { "term": "osmosis" }
}
```

Your program runs the lookup and sends back:

```json
{
  "type": "tool_result",
  "tool_use_id": "toolu_01A...",
  "content": "Osmosis: the movement of water across a membrane from a dilute to a concentrated solution."
}
```

The `id` links the result to the call, so the model knows which result belongs to which request. OpenAI's API works the same way with slightly different names (a **function call** item and a **function call output** item).

## Kinds of tools

| Kind | Who runs it | Examples |
|---|---|---|
| **Your own tools** | Your program | Look up your glossary, save a flashcard, check a database |
| **Built-in (server) tools** | The AI company | Web search, code execution, web fetch |
| **Connected tools** | Another service, often via MCP | Google Drive, GitHub, a calendar (next lesson) |

## Designing good tools

- **One clear job per tool.** "lookup_definition" beats "do_science_stuff".
- **Describe when to use it**, and what it returns, including errors.
- **Keep inputs simple** and give examples in each input's description.
- **Return useful, short results.** A 50-page dump fills the context window (lesson 5).
- **Fail clearly.** Return "not found" or a clear error message instead of crashing, so the model can try something else.
- **Give the fewest, safest powers.** A "read_calendar" tool is safer than a "do_anything_with_calendar" tool (lesson 32).

## Why this changes everything

Tool calling is what turns a text predictor into something that can act: check facts, do exact maths, read your files, use apps. It's also why agents need careful design: every tool you add is a new power the model can use, correctly or not.

:::challenge Test yourself
The model wants to know today's weather and you've given it a get_weather tool. Who actually fetches the weather?

<details><summary>Show answer</summary><strong>Your program</strong> (or the app). The model only outputs a tool call with the inputs; your code runs the real function and sends the result back.</details>
:::

:::challenge Improve the description
A tool is described as `"description": "dictionary"`. Why is that a problem, and what's better?

<details><summary>Show answer</summary>The model decides when to use a tool from its description; "dictionary" says almost nothing. Better: "Look up the definition of an English word. Use when the student asks what a word means or how to use it. Returns a short definition and an example sentence, or 'not found'."</details>
:::

## Key terms

- **Tool calling / function calling**: a model requesting that a program run a function with given inputs.
- **Tool definition**: a tool's name, description and input schema.
- **JSON Schema**: a standard way to describe the shape of data, used for tool inputs.
- **Tool call (`tool_use`)**: the model's structured request to use a tool.
- **Tool result**: the output your program sends back after running the tool.
- **Server tool**: a tool the AI company runs for you, such as web search.

???refs
- [Anthropic: Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) — includes advice on designing tools for agents.
- [Claude Platform documentation](https://platform.claude.com/docs) — Anthropic's official tool-use guides.
- [OpenAI developer docs](https://developers.openai.com/) — OpenAI's official function-calling guides.
???

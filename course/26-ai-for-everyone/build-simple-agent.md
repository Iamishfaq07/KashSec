# Build a simple agent in Python

Time to put everything together. In this lesson you'll read (and, if you have an API key, run) a complete **study-helper agent** of about 50 lines. It uses the Claude API from lesson 20 and the tool calling from lesson 28, wrapped in the agent loop from lesson 27. You'll understand every line, and see how the same agent would look with OpenAI.

## What our agent does

The student says: *"Make me flashcards for osmosis, enzymes and diffusion."* The agent:

1. looks up each term in the student's glossary with a **lookup_definition** tool;
2. saves a flashcard for each with an **add_flashcard** tool;
3. reports what it made, and says if a term wasn't in the glossary.

```mermaid
flowchart TD
    U["Student's request"] --> M["Model decides next step"]
    M -->|"tool call"| L["lookup_definition('osmosis')"]
    L --> M
    M -->|"tool call"| F["add_flashcard(front, back)"]
    F --> M
    M -->|"no more tool calls"| R["Final summary to the student"]
```

## The complete program

```python
import anthropic

client = anthropic.Anthropic()   # reads ANTHROPIC_API_KEY from the environment

# 1. The "world" our tools act on
GLOSSARY = {
    "osmosis": "Movement of water across a membrane from dilute to concentrated solution.",
    "enzyme": "A protein that speeds up chemical reactions in living things.",
}
FLASHCARDS = []

# 2. Tool definitions: what the model may ask for
tools = [
    {
        "name": "lookup_definition",
        "description": "Look up a science term in the student's glossary. Returns the definition, or 'not found'.",
        "input_schema": {
            "type": "object",
            "properties": {"term": {"type": "string", "description": "The term, e.g. 'osmosis'"}},
            "required": ["term"],
        },
    },
    {
        "name": "add_flashcard",
        "description": "Save one flashcard for the student. Use after looking up a definition.",
        "input_schema": {
            "type": "object",
            "properties": {
                "front": {"type": "string", "description": "The question or term"},
                "back": {"type": "string", "description": "The answer or definition"},
            },
            "required": ["front", "back"],
        },
    },
]

# 3. Our code runs the tools: the model only asks
def run_tool(name, tool_input):
    if name == "lookup_definition":
        return GLOSSARY.get(tool_input["term"].lower(), "not found")
    if name == "add_flashcard":
        FLASHCARDS.append((tool_input["front"], tool_input["back"]))
        return f"Saved. The student now has {len(FLASHCARDS)} flashcards."
    return f"Unknown tool: {name}"

# 4. The agent loop
messages = [{"role": "user", "content": "Make me flashcards for osmosis, enzymes and diffusion."}]

for step in range(10):                      # a safety limit on the number of loops
    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=4000,
        system="You are a study helper. Only use the glossary for definitions; never invent them.",
        tools=tools,
        messages=messages,
    )
    messages.append({"role": "assistant", "content": response.content})

    if response.stop_reason != "tool_use":  # no tool requested: the agent is done
        break

    results = []
    for block in response.content:
        if block.type == "tool_use":
            output = run_tool(block.name, block.input)
            results.append({"type": "tool_result", "tool_use_id": block.id, "content": output})
    messages.append({"role": "user", "content": results})

# 5. Show the final answer
for block in response.content:
    if block.type == "text":
        print(block.text)
print(FLASHCARDS)
```

## Reading it part by part

**1. The world.** `GLOSSARY` and `FLASHCARDS` stand in for a real database. In a real app these might be your notes or a flashcard app.

**2. Tool definitions.** Exactly the format from lesson 28. Notice the descriptions say *when* to use each tool.

**3. `run_tool`.** The only place anything actually happens. The model can *ask* for `add_flashcard`, but this function decides what that means. This is where you'd add safety checks, such as refusing unknown tools or limiting how many flashcards can be added.

**4. The loop.** Each time round:

- send the whole conversation (the API is stateless, lesson 20) plus the tools;
- add the model's reply to the history;
- if `stop_reason` isn't `"tool_use"`, the model has finished, so stop;
- otherwise run every tool it asked for and send back the results, each linked by `tool_use_id`.

The `for step in range(10)` limit is a simple **guardrail**: even if something goes wrong, the agent can't loop forever and run up a bill.

**5. The answer.** The final reply should say it made cards for osmosis and enzymes and that "diffusion" wasn't in the glossary, because the system prompt told it never to invent definitions. Try changing the instructions and see what happens.

:::lab Try it: Agent Loop Simulator
The [Agent Loop Simulator](#/labs/ai-agentloop) shows the same think → tool call → result cycle step by step in your browser, with no API key needed.
:::

## The same agent with OpenAI

The loop is identical in spirit; only names change (lesson 26). With OpenAI's Responses API, tools are passed as `tools=[{"type": "function", "name": ..., "description": ..., "parameters": {...}}]`, the model returns **function call** items, and you send back **function call output** items linked by a call ID. Every agent framework, from either company, is a version of this loop.

## Shortcuts: you don't always write the loop

Once you understand the loop, you can let libraries handle it:

| Option | What it does |
|---|---|
| **Anthropic SDK tool runner** | You write plain Python functions; the SDK runs the loop for you |
| **Claude Agent SDK** | The engine behind Claude Code as a library, with built-in file, search and command tools |
| **Claude Managed Agents** | Anthropic hosts the agent loop and a sandbox for its tools |
| **OpenAI Agents SDK** | OpenAI's library for building agents and multi-agent systems |

Learning the manual loop first means you'll understand what these tools are doing for you, and how to debug them.

## Make it yours

Ideas to extend the agent (each teaches something):

- Add a **quiz_me** tool that picks a random saved flashcard.
- Load the glossary from a **file of your own notes**.
- Add a rule in `run_tool` that **asks for confirmation** before saving more than 20 cards (human-in-the-loop, lesson 32).
- Print each tool call as it happens so you can **watch the agent think**.

:::challenge Test yourself
Why does the program send `messages` (the whole history) every time round the loop?

<details><summary>Show answer</summary>The API is <strong>stateless</strong>. The model only knows what's in the current request, so the history (including previous tool calls and results) must be sent each time for it to continue the task.</details>
:::

:::challenge Spot the guardrail
What stops this agent from running forever if the model keeps calling tools?

<details><summary>Show answer</summary><code>for step in range(10)</code>: the loop runs at most 10 times. Real agents use limits like this (on steps, time or cost) as basic guardrails.</details>
:::

## Key terms

- **Agent loop**: repeatedly calling the model, running requested tools and returning results until it stops.
- **`stop_reason: "tool_use"`**: the model's signal that it wants a tool run.
- **`tool_use_id`**: the ID linking a tool result to the call it answers.
- **Guardrail**: a limit or check that keeps an agent safe, such as a maximum number of steps.
- **Tool runner / agent SDK**: libraries that run the agent loop for you.

???refs
- [Claude Platform documentation](https://platform.claude.com/docs) — Anthropic's tool-use guides, including the tool runner.
- [Claude Agent SDK documentation](https://code.claude.com/docs/en/agent-sdk) — building agents on the same engine as Claude Code.
- [OpenAI developer docs](https://developers.openai.com/) — function calling and the OpenAI Agents SDK.
- [Anthropic: Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) — when to build an agent, and how to keep it simple.
???

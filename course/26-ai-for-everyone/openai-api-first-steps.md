# The OpenAI API: your first GPT program, and how it compares

In lesson 20 you wrote a first program that talks to Claude. This lesson does the same with OpenAI's API, then compares the two side by side. You'll see that once you understand one AI API, the others are small variations: a request goes in with a model name, instructions and input; a response comes back with text and token usage.

## The Responses API

OpenAI's main API for new projects is the **Responses API**. A request contains:

| Part | Meaning | Claude equivalent (lesson 20) |
|---|---|---|
| `model` | Which GPT model to use | `model` |
| `instructions` | Rules and role for the whole task | `system` |
| `input` | The user's message (or a list of messages) | `messages` |
| `max_output_tokens` (optional) | Longest reply allowed | `max_tokens` (required in Claude's API) |
| `tools` (optional) | Built-in tools like web search, or your own functions | `tools` |

And the response gives you:

| Part | Meaning |
|---|---|
| `output_text` | A convenient shortcut to the reply's text (in the official SDKs) |
| `output` | The full list of output items: text, tool calls and so on |
| `usage` | Input and output tokens used, which is what you pay for |

## A first Python program

Using OpenAI's official Python library:

```python
from openai import OpenAI

client = OpenAI()   # reads your API key from the OPENAI_API_KEY environment variable

response = client.responses.create(
    model="gpt-5.5",   # an example model name; check OpenAI's models page for current ones
    instructions="You are a friendly tutor for 14-year-olds. Keep answers short.",
    input="Explain photosynthesis in 3 bullet points.",
)

print(response.output_text)
```

Line by line:

1. `from openai import OpenAI` loads the official library (installed with `pip install openai`).
2. `OpenAI()` creates a client that finds your key in the environment.
3. `client.responses.create(...)` sends the request.
4. `response.output_text` is the reply's text.

## Side by side with Claude

```mermaid
flowchart LR
    subgraph A["Anthropic: Messages API"]
      A1["model"] --- A2["system"] --- A3["messages: user/assistant"] --- A4["max_tokens (required)"]
      A5["→ content blocks, stop_reason, usage"]
    end
    subgraph O["OpenAI: Responses API"]
      O1["model"] --- O2["instructions"] --- O3["input"] --- O4["max_output_tokens (optional)"]
      O5["→ output items, output_text, usage"]
    end
```

| Idea | Claude (Anthropic) | GPT (OpenAI) |
|---|---|---|
| Install | `pip install anthropic` | `pip install openai` |
| Key in environment | `ANTHROPIC_API_KEY` | `OPENAI_API_KEY` |
| Create client | `anthropic.Anthropic()` | `OpenAI()` |
| Send request | `client.messages.create(...)` | `client.responses.create(...)` |
| Role and rules | `system=` | `instructions=` |
| User's text | `messages=[{"role": "user", ...}]` | `input=` |
| Reply length limit | `max_tokens=` (required) | `max_output_tokens=` (optional) |
| Read the reply | loop over `message.content` text blocks | `response.output_text` |
| Billing | per input and output token | per input and output token |

:::lab Try it: API Compare
Open the [API Compare lab](#/labs/ai-apicompare). Fill in one request, see it written for both Claude's Messages API and OpenAI's Responses API at the same time, then match each part to its twin.
:::

## Conversations and state

Claude's Messages API is **stateless**: your program sends the whole conversation every time (lesson 20). OpenAI's Responses API offers both options:

- send the full history yourself, the same way; or
- let OpenAI **store** the conversation and continue it by referring to the previous response's ID.

Stored conversations are convenient, but remember they mean your users' messages are kept on the provider's servers for a while. Check the data and retention rules before storing anything sensitive.

## API keys and costs: same rules

Everything from lesson 20 applies:

- **Keys are passwords.** Use environment variables, never put them in code or chats, and delete a leaked key immediately in the dashboard.
- **Set a spending limit** on your account.
- **Pricing is per token**, with output tokens costing more than input; smaller models cost much less. Check the official pricing page for current numbers.

## Which API should I learn?

Both. The concepts are identical, and the differences are mostly names. A sensible approach:

1. Learn the concepts with one (lesson 20 or this lesson).
2. Notice the differences using the comparison table.
3. When you build something, choose based on which model does your task best, cost, and the features you need. Many real apps support more than one provider.

## Building responsibly

The same checklist as lesson 20 applies to any AI API:

- Tell users they're talking to an AI, and follow the provider's usage policies.
- Don't log or store private data you don't need.
- Handle errors and refusals instead of assuming a normal reply.
- Test your app against misuse, including prompt injection (Path 18).

:::challenge Test yourself
What's the OpenAI Responses API equivalent of Claude's `system` parameter?

<details><summary>Show answer</summary><code>instructions</code>. Both set the model's role and rules for the whole request.</details>
:::

:::challenge Translate it
A Claude request has `system="Be concise."` and one user message, `"Define osmosis."`. Write the matching OpenAI `responses.create` arguments.

<details><summary>Show answer</summary><code>model="…", instructions="Be concise.", input="Define osmosis."</code>, then read <code>response.output_text</code>.</details>
:::

## Key terms

- **Responses API**: OpenAI's main API for generating model responses.
- **instructions**: the OpenAI parameter for role and rules (Claude's `system`).
- **input**: the user's message or messages in the Responses API.
- **output_text**: an SDK shortcut to a response's text.
- **Stored conversation**: a provider keeping conversation history so you can continue it by ID.

???refs
- [OpenAI API quickstart](https://developers.openai.com/api/docs/quickstart?language=python) — OpenAI's official first steps with the Responses API in Python.
- [OpenAI Python library reference](https://developers.openai.com/api/reference/python) — the official SDK reference.
- [Claude Platform documentation](https://platform.claude.com/docs) — Anthropic's API docs, for comparison with lesson 26.20.
???

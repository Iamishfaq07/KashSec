# The Claude API: your first program that talks to Claude

The Claude app is for people. The **Claude API** is for programs. With a few lines of code, your own app, website or script can send a message to Claude and get a reply. This is how companies build AI features into their products, and how you'll build your own study assistant in the capstone. This lesson explains the ideas first, then walks through a tiny Python program. You can follow it fully without running any code.

## What is an API?

An **API (Application Programming Interface)** is a way for one program to ask another for something. A weather app uses a weather API; a payment page uses a payment API. The Claude API lets your program send Claude a request and receive its answer as data.

```mermaid
sequenceDiagram
    participant App as Your program
    participant API as Claude API
    participant M as Claude model
    App->>API: Request: model, instructions, messages (+ your API key)
    API->>M: Run the model
    M-->>API: Generated reply
    API-->>App: Response: text, stop reason, token usage
```

## The building blocks of a request

Every request to Claude's **Messages API** contains a few parts. They map directly onto ideas you already know:

| Part | What it is | You learned it in… |
|---|---|---|
| `model` | Which Claude model to use, by its exact ID | Lesson 15 (model tiers) |
| `max_tokens` | The longest reply allowed, in tokens | Lesson 5 (tokens) |
| `system` | Instructions that apply to the whole conversation: role, rules, style | Lessons 9 and 14 (role, custom instructions) |
| `messages` | The conversation so far, as `user` and `assistant` turns | Lesson 4 (the model reads everything so far) |

And the **response** gives you back:

| Part | Meaning |
|---|---|
| `content` | Claude's reply, as a list of blocks (usually text) |
| `stop_reason` | Why it stopped: finished normally (`end_turn`), hit `max_tokens`, wants to use a tool, or declined (`refusal`) |
| `usage` | How many input and output tokens were used, which is what you pay for |

:::lab Try it: API Request Builder
Open the [API Request Builder lab](#/labs/ai-apirequest). Fill in the model, system prompt and message, watch the request appear as real JSON, then "send" it to a simulated Claude and read the response. No account or key needed. Then fix four broken requests.
:::

## A first Python program

Here is a complete program using Anthropic's official Python library (the **SDK**). Read it line by line:

```python
import anthropic

client = anthropic.Anthropic()   # reads your API key from the ANTHROPIC_API_KEY environment variable

message = client.messages.create(
    model="claude-opus-5-5",     # an exact model ID; check the models page for current ones
    max_tokens=1000,             # the longest reply allowed
    system="You are a friendly tutor for 14-year-olds. Keep answers short.",
    messages=[
        {"role": "user", "content": "Explain photosynthesis in 3 bullet points."}
    ],
)

for block in message.content:    # the reply is a list of content blocks
    if block.type == "text":
        print(block.text)
```

What each part does:

1. `import anthropic` loads the official library (installed with `pip install anthropic`).
2. `anthropic.Anthropic()` creates a **client**, which finds your API key automatically.
3. `client.messages.create(...)` sends the request and waits for the reply.
4. The loop prints every text block in Claude's answer.

To continue the conversation, you add Claude's reply and your next message to the `messages` list and send the whole list again. **The API doesn't remember previous requests by itself**: your program keeps the history. That's the context window from lesson 5, made visible.

## API keys: the password for your account

To use the API you create an account on Anthropic's developer platform (the **Console**) and generate an **API key**: a long secret string that proves requests come from you, and that gets **billed to you**.

:::danger Treat API keys like passwords
- **Never paste a key into code you share**, into a chat, a screenshot, or a public GitHub repository. Bots scan GitHub for leaked keys within minutes.
- Store it in an **environment variable** (as the example does) or a secrets manager, not in the code file.
- If a key leaks, **delete it in the Console immediately** and create a new one.
- Set a **spending limit** on your account so a bug or leak can't run up a big bill.
:::

## How API pricing works

The API is paid **per token**: a price per million **input** tokens (everything you send, including the history) and a higher price per million **output** tokens (what Claude writes). Smaller, faster models cost far less than the most capable ones. Exact prices change, so check the pricing page in Anthropic's official docs; the cost formula stays the same:

```text
cost ≈ (input tokens × input price) + (output tokens × output price)
```

Because you re-send the whole conversation each time, long chats cost more per message. Developers keep costs down by choosing the right model, keeping prompts focused, and using features like **prompt caching** (re-using a long unchanged beginning of a prompt at a discount).

## What else the API can do

You'll use several of these in later modules:

| Feature | What it lets your program do |
|---|---|
| **Streaming** | Show the reply word by word as it's written |
| **Images and PDFs** | Send pictures and documents for Claude to read |
| **Tool use** | Let Claude call functions you define, like "look up the weather" (Module 5) |
| **Structured outputs** | Get replies in an exact data format (JSON) your program can read |
| **Thinking and effort** | Control how deeply Claude reasons before answering |
| **Web search** | Let Claude search the web from inside your app |

## Building responsibly

If you build something other people use:

- **Follow Anthropic's usage policies** and say clearly that users are talking to an AI.
- **Protect your users' data**: don't log private information you don't need.
- **Handle refusals and errors** gracefully: check `stop_reason` instead of assuming there's always a normal answer.
- **Test with many kinds of input**, including attempts to misuse your app (Path 18 covers prompt injection and how to defend against it).

:::challenge Test yourself
Your program sends "What's my name?" after earlier telling Claude "My name is Sam" in a *separate* request. Claude doesn't know the name. Why?

<details><summary>Show answer</summary>The API is <strong>stateless</strong>: each request only contains what you send. To continue a conversation, your program must include the earlier messages (and Claude's replies) in the <code>messages</code> list every time.</details>
:::

:::challenge Spot the risk
A classmate's homework repository on GitHub contains the line `client = anthropic.Anthropic(api_key="sk-ant-api03-...")`. What should they do?

<details><summary>Show answer</summary>Treat the key as leaked: <strong>delete it in the Console now</strong>, create a new one, store it in an environment variable instead of the code, remove it from the repository (and its history), and check the account's usage for anything unexpected.</details>
:::

## Key terms

- **API**: a way for one program to request something from another.
- **Messages API**: Claude's main API endpoint for sending conversations and getting replies.
- **SDK**: an official library that makes calling the API easier from a programming language.
- **System prompt**: instructions that apply across the conversation.
- **API key**: a secret that authenticates your requests and links them to your bill.
- **Stateless**: the API keeps no memory between requests; your program sends the history.
- **Stop reason**: why Claude stopped writing a reply.

???refs
- [Claude Platform documentation](https://platform.claude.com/docs) — Anthropic's official API guides, model list and reference.
- [Anthropic Python SDK](https://github.com/anthropics/anthropic-sdk-python) — the official Python library used in this lesson.
- [Anthropic Academy](https://anthropic.skilljar.com/) — free courses including Building with the Claude API.
???

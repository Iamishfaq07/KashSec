# Tokens and the context window: the AI's short-term memory

You have learned that a chatbot writes one piece at a time. This lesson explains what those pieces are (**tokens**) and how much text an AI can look at in one go (its **context window**). These two ideas explain why long chats get forgetful, why big files sometimes fail, and how AI services decide what to charge.

## Tokens: the pieces AI reads and writes

A model does not read letters or whole words the way you do. It breaks text into chunks called **tokens**. A token is often a whole common word, but long or unusual words get split into several pieces.

Here is roughly how a sentence might be split (each box is one token):

| Text | Possible tokens |
|---|---|
| `I love cats` | `I` · ` love` · ` cats` |
| `unbelievable` | `un` · `bel` · `ievable` |
| `ChatGPT` | `Chat` · `G` · `PT` |
| `2026` | `202` · `6` |

The exact split depends on the model; every company uses its own **tokenizer** (the tool that does the splitting). A handy rule of thumb for English:

- **1 token ≈ 4 characters ≈ ¾ of a word**
- **100 tokens ≈ 75 words**
- **A typical page of text ≈ 500 to 700 tokens**

Other languages, code, and unusual spellings usually take **more** tokens for the same amount of meaning.

:::tip Why tokens explain the "strawberry" problem
Ask some models "How many r's are in strawberry?" and they may get it wrong. The model sees tokens like `straw` + `berry`, not ten separate letters, so counting letters is genuinely awkward for it. Newer models often handle this, or use a tool to count, but it shows how differently AI "sees" text.
:::

## The context window: what the AI can see at once

Every time the model predicts the next token, it looks at a block of text: your messages, its own replies, any files you uploaded, and hidden instructions from the app. That block is called the **context**. The maximum size of that block, measured in tokens, is the **context window**.

```mermaid
flowchart LR
    subgraph CW["Context window (fixed size, measured in tokens)"]
      SI["App's hidden instructions"]
      F["Files you uploaded"]
      H["Earlier messages<br/>(yours and the AI's)"]
      N["Your newest message"]
      R["The reply being written"]
    end
    CW --> M["Model predicts next token"]
```

Think of it as the AI's **desk**. Everything it needs must fit on the desk. A big desk holds a whole book; a small desk holds a few pages. Modern models have large context windows, often hundreds of thousands of tokens (several long books), but they are never unlimited.

### What happens when the desk is full?

Different apps handle a full context window differently:

- **Older parts drop off.** The chat may "forget" what you said at the start.
- **The app summarises.** Some apps compress older parts of a long chat into a short summary to make room, so details can be lost.
- **You get an error.** A file or chat may be "too long" and you must start a new chat or shorten the input.

Even before the window is full, **very long chats can get less focused**. The model has more text to weigh, and an important instruction from 50 messages ago can get less attention than you expect.

:::lab Try it: Token Counter
Open the [Token Counter lab](#/labs/ai-tokens). Paste or type text and watch it split into coloured tokens with a running count. Then fill a small pretend context window and see the oldest messages fall off the desk as the conversation grows.
:::

## Practical habits that come from this

| Situation | What to do |
|---|---|
| Changing to a new topic | **Start a new chat.** Old, unrelated messages only clutter the desk. |
| The AI forgot an earlier rule | Repeat the important rule in your latest message. |
| A long chat getting confused | Ask for a short summary, then start a new chat and paste that summary in. |
| Uploading a huge document | Ask about one section at a time, or tell it which part matters. |
| Important instructions | Put them clearly at the start of your message, not buried in the middle. |

## Tokens and cost

When companies and developers use AI through an **API** (a way for programs to talk to the model directly), they usually pay **per token**: a price per million input tokens (what you send) and per million output tokens (what the model writes). Output tokens usually cost more than input tokens.

For you as a normal app user, this shows up differently: free plans and paid plans have **usage limits**, and long chats with big files use up your allowance faster, because every new reply means the model re-reads the whole context.

```mermaid
flowchart LR
    A["Message 1"] --> B["Reply 1"]
    B --> C["Message 2<br/>(model re-reads 1 + reply 1)"]
    C --> D["Reply 2"]
    D --> E["Message 3<br/>(model re-reads everything again)"]
```

That is one more reason to start fresh chats for new topics: it is faster, more focused, and kinder to your limits.

## Context is not memory

Two different things are easy to confuse:

- **Context** is what is on the desk *right now* in this chat. When you open a brand-new chat, the desk is empty.
- **Memory** is an optional app feature that saves notes about you (for example "prefers short answers", "is studying for Security+") and puts them on the desk at the start of new chats.

Claude and ChatGPT both offer memory and project features, which you will set up in later modules. Understanding that memory is simply "notes the app adds to the context" helps you control it.

:::challenge Test yourself
Roughly how many tokens is a 1,500-word essay?

<details><summary>Show answer</summary>About <strong>2,000 tokens</strong>. Using "100 tokens ≈ 75 words": 1,500 ÷ 75 × 100 = 2,000.</details>
:::

:::challenge Debug the chat
You have been chatting with an AI for two hours about a school project. At the start you told it "always answer in British English". Now it is using American spellings. What is the likely reason and the fix?

<details><summary>Show answer</summary>The early instruction is far back in a very long context; it may have been summarised away, dropped, or simply given less weight. Fix: repeat the instruction in your latest message, or start a new chat with a summary and the rule at the top. Better still, put lasting preferences in the app's custom instructions or project settings.</details>
:::

## Key terms

- **Token**: a chunk of text (a word or part of a word) that a model reads and writes.
- **Tokenizer**: the tool that splits text into tokens; each model family has its own.
- **Context**: all the text the model looks at for the current reply.
- **Context window**: the maximum amount of context, measured in tokens.
- **API**: a way for programs to use an AI model directly, usually paid per token.
- **Memory**: an app feature that saves notes about you and adds them to new chats.

???refs
- [OpenAI Tokenizer](https://platform.openai.com/tokenizer) — paste text and see how OpenAI's models split it into tokens, then compare with the lab.
- [Hugging Face LLM Course](https://huggingface.co/learn/llm-course) — a free, more technical course on how language models and tokenizers work, for when you are ready to go deeper.
- [OpenAI Academy](https://academy.openai.com/) — OpenAI's free courses and guides on using ChatGPT for study and work (sign in with a ChatGPT account to track progress).
???

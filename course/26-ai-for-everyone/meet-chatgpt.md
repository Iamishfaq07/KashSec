# Meet ChatGPT: OpenAI, GPT models and the app

Module 4 is all about **ChatGPT**, the AI assistant that made chatbots famous when it launched in November 2022. You already know how AI works, how to prompt it and how to use Claude, so you'll find most ideas familiar. This module shows what's the same, what's different, and how to use ChatGPT's own features well. It follows the topics in **OpenAI Academy**'s free courses and OpenAI's help centre, linked throughout.

## Who makes ChatGPT?

**ChatGPT** is made by **OpenAI**, an AI research company founded in 2015. A few names to get straight:

| Name | What it is |
|---|---|
| **OpenAI** | The company |
| **GPT** | OpenAI's family of language models ("Generative Pre-trained Transformer", lesson 1) |
| **ChatGPT** | The chat app (web, desktop, mobile) built on GPT models |
| **Custom GPTs** | Your own versions of ChatGPT set up for one job (lesson 23) |
| **Codex** | OpenAI's coding agent (lesson 25) |
| **OpenAI API** | How developers use the models in their own apps (lesson 26) |

## ChatGPT vs. Claude: same idea, different design choices

Both are large language models trained to be helpful assistants, so every skill from Modules 1–2 transfers directly: the six ingredients, examples, step-by-step thinking, the CHECK routine and safe use.

```mermaid
flowchart LR
    S["Same everywhere:<br/>next-token prediction · context window ·<br/>prompting · hallucinations · privacy habits"]
    S --> C["Claude<br/>(Anthropic)"]
    S --> G["ChatGPT<br/>(OpenAI)"]
    C --> CF["Projects · Artifacts · Research ·<br/>Claude Code"]
    G --> GF["Projects · Custom GPTs · Canvas ·<br/>deep research · image generation · Codex"]
```

The differences are mostly **features and style**: each app names and arranges its tools differently, and each model has its own writing style and strengths. Many people use both and compare answers on important questions (lesson 12).

## GPT models and the model picker

OpenAI releases new GPT models regularly, with names and version numbers that change. The ChatGPT app usually picks a suitable model **automatically**, often deciding for itself when a question needs deeper **thinking** (reasoning, lesson 4). Depending on your plan, a **model picker** lets you choose:

- a **fast** option for everyday questions;
- a **thinking** option that reasons longer for maths, science, planning and code;
- sometimes a **most capable** option on higher plans.

As with Claude: start with the default, and switch to a thinking option when a problem is genuinely hard.

## Where you can use ChatGPT

| Place | Notes |
|---|---|
| **chatgpt.com** | In any browser |
| **Desktop app** | Windows and Mac |
| **Mobile app** | iPhone and Android, with voice and camera |
| **Codex** | OpenAI's coding agent (lesson 25) |
| **OpenAI API** | For developers (lesson 26) |

Install only from chatgpt.com or the official app store listing from OpenAI. Fake "ChatGPT" apps are one of the most common app scams (lesson 7).

## Plans in plain English

ChatGPT has a **free plan** and several **paid plans** (for individuals, power users, teams, businesses and education). Prices and limits change, but paid plans generally give:

- **higher usage limits**;
- access to **more capable models** and longer thinking;
- more of the advanced tools (for example deep research, agent features, more image generation);
- **business and education plans** with admin controls and different data terms.

The free plan is enough for this path. If your school provides ChatGPT, use their account and follow their rules.

## A tour of the ChatGPT screen

```mermaid
flowchart TB
    subgraph G["ChatGPT"]
      direction LR
      L["Sidebar:<br/>New chat · Search chats · Projects ·<br/>GPTs · Library · Settings"]
      M["Centre:<br/>the conversation"]
      B["Message box:<br/>+ (files, photos, tools) ·<br/>model picker · voice"]
    end
```

| Control | Use it to… |
|---|---|
| **New chat** | Start fresh for each topic |
| **+ / tools** | Upload files and photos; turn on web search, deep research, image creation and more |
| **Model picker** | Choose fast or thinking models (where available) |
| **Projects** | Group chats and files for one subject (lesson 22) |
| **GPTs** | Find or build custom GPTs (lesson 23) |
| **Library** | Find images you've created |
| **Settings** | Personalisation, memory, data controls |

## Data controls: check them now

In **Settings → Data controls** (names may change) you can:

- choose whether your chats are used to **improve the model**;
- **export** or **delete** your data;
- use **Temporary Chat**: a chat that isn't saved to your history, doesn't use or create memories, and isn't used for training.

OpenAI's help centre and privacy policy explain the current rules (links below). Business and education accounts usually have different defaults set by the organisation.

:::lab Try it: Build a Custom GPT
Later in this module you'll design your own study assistant in the [Custom GPT Builder lab](#/labs/ai-gptbuilder). Take a quick look now to see what you'll be building towards.
:::

## Your first ChatGPT session

1. Start a **new chat** and ask: *"I'm a student new to ChatGPT. In a table, show me 5 ways you can help me study, with an example prompt for each."*
2. Ask the same question you asked Claude in lesson 15. Compare the two answers: style, length, usefulness.
3. Open **Settings → Data controls** and look at the options.
4. Try a **Temporary Chat** for a one-off question.

:::challenge Test yourself
What's the difference between GPT and ChatGPT?

<details><summary>Show answer</summary><strong>GPT</strong> is OpenAI's family of language models. <strong>ChatGPT</strong> is the chat app built on top of those models, with extras like chat history, file uploads, tools and memory.</details>
:::

:::challenge Transfer check
Which skills from Modules 1–2 still apply when you switch from Claude to ChatGPT?

<details><summary>Show answer</summary>All of them: the six prompt ingredients, examples and formats, step-by-step thinking, fixing bad answers, the CHECK routine for hallucinations, and the privacy rules about what never to paste. Both are large language models with context windows and the same kinds of mistakes.</details>
:::

## Key terms

- **OpenAI**: the company that makes ChatGPT and the GPT models.
- **GPT**: OpenAI's family of language models.
- **ChatGPT**: OpenAI's chat app built on GPT models.
- **Thinking model**: a model option that reasons longer before answering.
- **Temporary Chat**: a ChatGPT chat that isn't saved to history, memory or training.
- **Data controls**: ChatGPT settings for training, export and deletion of your data.

???refs
- [OpenAI Academy](https://academy.openai.com/) — OpenAI's free courses on using ChatGPT, with badges on some courses.
- [ChatGPT Help Center](https://help.openai.com/) — official, current guides to every feature and plan.
- [OpenAI Data Controls FAQ](https://help.openai.com/en/articles/7730893-data-controls-faq) — training settings, Temporary Chat, export and deletion.
???

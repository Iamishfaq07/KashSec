# The kinds of AI, from spam filters to chatbots

"AI" is a big umbrella word. A spam filter, a self-driving car and ChatGPT are all called AI, but they are very different. This lesson gives you a simple map so the words you hear in news and job ads stop being confusing.

## The nesting dolls of AI

The terms fit inside each other like nesting dolls. Each one is a smaller, more specific part of the one outside it.

```mermaid
flowchart TB
    subgraph AI["Artificial intelligence: any computer doing 'thinking' tasks"]
      subgraph ML["Machine learning: learns from examples"]
        subgraph DL["Deep learning: learns with large neural networks"]
          subgraph GEN["Generative AI: creates new content"]
            LLM["Large language models (LLMs):<br/>Claude, ChatGPT, Gemini"]
          end
        end
      end
    end
```

- **Artificial intelligence** is the whole field.
- **Machine learning** is the part that learns from examples (you met it last lesson).
- **Deep learning** is machine learning using **neural networks**: huge webs of simple maths units, loosely inspired by brain cells, stacked in many layers. "Deep" just means many layers.
- **Generative AI** is deep learning that *creates* things: text, pictures, music, video, code.
- **Large language models (LLMs)** are generative AI trained on enormous amounts of text. They power chatbots.

So: every LLM is generative AI, every generative AI is deep learning, and so on outward. But not every AI is an LLM. A spam filter is AI, but it is not a chatbot.

## A simple picture of a neural network

You do not need the maths. Just picture this: numbers go in on the left, pass through layers of connected units, and a prediction comes out on the right. During training, the strength of every connection is nudged up or down until the predictions get good.

```mermaid
flowchart LR
    I1(("Input")) --> H1(("•"))
    I1 --> H2(("•"))
    I2(("Input")) --> H1
    I2 --> H2
    I2 --> H3(("•"))
    I3(("Input")) --> H2
    I3 --> H3
    H1 --> O(("Output"))
    H2 --> O
    H3 --> O
```

A big chatbot has the same idea with **hundreds of billions** of these connections, called **parameters**. That is the "large" in large language model.

## Two families: AI that sorts vs. AI that creates

A useful way to sort AI tools is by what they produce.

| | Predictive (sorting) AI | Generative (creating) AI |
|---|---|---|
| **What it outputs** | A label, number or choice | New text, images, audio, video or code |
| **Example question** | "Is this email spam?" | "Write a polite reply to this email." |
| **Examples** | Spam filters, fraud detection, recommendations, face unlock | Claude, ChatGPT, image generators, AI music, coding assistants |
| **How it can fail** | Wrong label (a real email marked spam) | Confident, convincing, made-up content |

Both are useful. Both make mistakes. Generative AI is the newer, more talked-about one, and it is what the rest of this path focuses on.

## The kinds of generative AI

| Input → Output | What it does | Examples |
|---|---|---|
| Text → Text | Chat, explain, summarise, translate, write | Claude, ChatGPT, Gemini |
| Text → Image | Draws a picture from a description | Image generators built into chat apps |
| Text → Code | Writes and fixes programs | Claude Code, Codex, Copilot |
| Speech ↔ Text | Turns talk into text and text into a voice | Voice modes in chat apps |
| Image → Text | Describes or reads a photo | Uploading a photo of a worksheet to a chatbot |
| Text → Video / Music | Creates short clips or songs | Video and music generators |

Many modern assistants are **multimodal**: one model that can read text, look at images, listen to speech and reply in several forms. When you photograph a maths problem and ask Claude or ChatGPT to explain it, you are using multimodal AI.

## Narrow AI vs. "general" AI

Every AI that exists today is good at a particular range of tasks. A chess AI cannot drive a car. A chatbot can do a surprising variety of language tasks, but it still cannot, by itself, go to the shop for you.

People sometimes talk about **AGI (artificial general intelligence)**: a hypothetical AI that could learn and do almost any task a human can. Companies and researchers disagree about whether, when and how that might happen. For this course, the practical point is: treat today's AI as a powerful tool with real limits, not as a person.

## Assistants vs. agents

One more pair of words you will hear constantly:

- An **AI assistant** answers you. You ask, it replies, and *you* decide what to do with the answer.
- An **AI agent** can *take actions*: search the web, open files, run code, send an email, book something. It works in a loop: plan, act, check the result, repeat.

```mermaid
flowchart LR
    subgraph AS["Assistant"]
      Q1["You ask"] --> R1["It answers"] --> Y1["You act"]
    end
    subgraph AG["Agent"]
      Q2["You give a goal"] --> P2["It plans"] --> T2["It uses tools"] --> C2["It checks results"]
      C2 --> P2
      C2 --> D2["Reports back"]
    end
```

Agents are powerful and are covered in the advanced part of this path, along with how to keep them safe.

:::tip Name check
**Claude** is a family of AI models made by the company **Anthropic**. **ChatGPT** is an app made by the company **OpenAI**, powered by its **GPT** models. **Gemini** is Google's, and **Copilot** is Microsoft's. They all work on the same basic idea you are learning here.
:::

:::challenge Sort these
Which of these are generative AI? (a) A bank app flagging a strange purchase as fraud. (b) Asking a chatbot to write a birthday poem. (c) A tool that turns your description into a picture. (d) A music app suggesting the next song.

<details><summary>Show answer</summary><strong>(b) and (c)</strong> create new content, so they are generative. <strong>(a) and (d)</strong> are predictive AI: they choose a label or an item from things that already exist.</details>
:::

:::challenge Test yourself
Is every AI a large language model? Explain using the nesting dolls.

<details><summary>Show answer</summary>No. LLMs are the <em>innermost</em> doll: a kind of generative AI, which is a kind of deep learning, which is a kind of machine learning, which is a kind of AI. A spam filter or face unlock is AI but not an LLM.</details>
:::

## Key terms

- **Deep learning**: machine learning using neural networks with many layers.
- **Neural network**: a web of simple connected maths units that learns by adjusting connection strengths.
- **Parameters**: the adjustable connection strengths inside a model; big chatbots have billions.
- **Large language model (LLM)**: a generative AI model trained on huge amounts of text.
- **Multimodal**: able to work with more than one type of input or output, such as text, images and audio.
- **AI agent**: an AI that can take actions with tools in a plan-act-check loop.

???refs
- [AI for Everyone (DeepLearning.AI)](https://www.coursera.org/learn/ai-for-everyone) — Andrew Ng's beginner course on what AI can and cannot do; free to audit on Coursera.
- [Generative AI for Beginners (Microsoft)](https://github.com/microsoft/generative-ai-for-beginners) — a free, open lesson series on generative AI and building with it.
- [Elements of AI](https://www.elementsofai.com/) — a free, non-technical introduction to AI from the University of Helsinki and MinnaLearn.
???

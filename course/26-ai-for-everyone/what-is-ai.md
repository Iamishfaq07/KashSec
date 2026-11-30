# What is AI? A plain-English start

You have probably used artificial intelligence today without noticing. Your phone unlocked when it saw your face. Your email quietly moved a scam into the spam folder. A video app suggested something you actually wanted to watch. A map app found a faster way around a traffic jam. Every one of those was a computer doing something we used to think needed a human brain.

This lesson assumes you know **nothing** about AI. No maths, no coding. By the end you will be able to explain what AI is to a friend, and you will know why this path ends with you building your own AI helper.

## The one-sentence definition

**Artificial intelligence (AI)** is a computer system that does tasks we normally link to human thinking: recognising pictures, understanding language, making predictions, or making decisions.

That is it. AI is not a robot, not a brain in a box, and not magic. It is software. Some of it is very clever software, but it is still a program running on a computer.

## Normal programs vs. AI: rules vs. examples

The easiest way to understand AI is to compare it with a normal program.

A **normal program** follows rules that a person wrote by hand. A calculator is a good example. Someone wrote the exact steps for adding two numbers, and the calculator follows them perfectly every time.

But some tasks are almost impossible to write rules for. Try writing rules that recognise a cat in a photo. "Has pointy ears"? So do foxes. "Has whiskers"? So do seals. "Is furry"? So is a rug. You would never finish.

**AI takes a different approach.** Instead of writing rules, we show the computer thousands of examples ("this is a cat", "this is not a cat") and let it find the patterns by itself. That process is called **machine learning**, and you will try it yourself in the next lesson.

```mermaid
flowchart LR
    subgraph N["Normal program"]
      R1["Person writes the rules"] --> P1["Computer follows the rules"] --> O1["Answer"]
    end
    subgraph A["AI (machine learning)"]
      E2["Person gives many examples"] --> L2["Computer finds the patterns"] --> M2["A 'model' that can guess new answers"]
    end
```

The thing the computer builds from all those examples is called a **model**. When people say "an AI model", they mean the learned pattern-finder that you can now ask questions.

## AI you already use

| Where you see it | What the AI is doing |
|---|---|
| Face unlock on your phone | Recognising *your* face from a camera image |
| Spam filter | Predicting whether a new email is a scam |
| Video and music suggestions | Predicting what you will enjoy next |
| Maps and ride apps | Predicting traffic and arrival times |
| Voice assistants | Turning your speech into text, then into an action |
| Translation apps | Turning a sentence in one language into another |
| Chatbots like Claude and ChatGPT | Writing a reply to whatever you type |

Notice the word **predicting** keeps coming up. Almost all AI is, at its heart, a prediction machine. It looks at something new and predicts the most likely answer based on the examples it learned from. Keep this idea in mind, because it explains both why AI is so useful and why it sometimes gets things confidently wrong.

## What AI is *not*

Movies give AI a big reputation. Here is what today's AI does **not** do:

- **It does not "understand" like you do.** A chatbot can explain photosynthesis well, but it has never seen a plant. It learned patterns in text written by people who had.
- **It does not have feelings or wants.** When a chatbot says "I'd be happy to help!", that is a learned, polite way of writing, not happiness.
- **It is not always right.** It can produce answers that sound perfect and are completely false. Lesson 6 is all about this.
- **It does not know everything.** It only knows patterns from the data it learned from, and that data stops at a certain date.

:::tip A helpful way to picture it
Think of an AI chatbot as an extremely well-read assistant who has read a huge library but never left the library. It can summarise, explain and draft brilliantly. It cannot check the real world on its own, and it sometimes misremembers what it read.
:::

## Why AI is suddenly everywhere

AI ideas are more than 70 years old, so why the explosion now? Three things came together:

1. **Lots of data.** The internet gave us enormous amounts of text, pictures and video to learn from.
2. **Powerful chips.** Graphics chips (GPUs), first built for video games, turned out to be very good at the maths AI needs.
3. **Better methods.** In 2017 researchers published a design called the **transformer**, which made it practical to train very large language models. The "T" in ChatGPT stands for transformer.

The result was **generative AI**: AI that does not just sort or predict a label, but *creates* new text, images, audio or code. Chatbots like **Claude** (made by Anthropic) and **ChatGPT** (made by OpenAI) are the best-known examples, and you will learn to use both in this path.

## Why this matters for you

AI tools are becoming as normal as search engines. People who know how to use them well, and safely, save hours every week: summarising notes, drafting emails, explaining hard topics, writing and fixing code. People who use them badly copy wrong answers, leak private data, or get into trouble at school or work.

This path takes you from zero to confident:

```mermaid
flowchart LR
    A["1. What AI is<br/>(you are here)"] --> B["2. Talking to AI well<br/>(prompting)"]
    B --> C["3. Claude, step by step"]
    C --> D["4. ChatGPT, step by step"]
    D --> E["5. AI agents that<br/>take actions"]
    E --> F["6. Build your own<br/>AI study helper"]
```

:::challenge Test yourself
Your friend says: "AI is just a program that follows rules someone typed in." Is that right? What is the key difference?

<details><summary>Show answer</summary>Not quite. A <strong>normal program</strong> follows rules a person wrote. An <strong>AI model</strong> learns its own patterns from lots of examples, which is why it can handle messy tasks like recognising faces or understanding sentences, where nobody could write all the rules by hand.</details>
:::

:::challenge Spot the AI
Which of these use AI: (a) a calculator adding 2 + 2, (b) your email's spam folder, (c) a photo app that groups pictures by the people in them?

<details><summary>Show answer</summary><strong>(b) and (c).</strong> The spam filter predicts whether an email is junk, and the photo app recognises faces; both learned from examples. The calculator follows fixed rules, so it is a normal program.</details>
:::

## Key terms

- **Artificial intelligence (AI)**: computer systems that do tasks linked to human thinking, such as recognising, understanding, predicting and deciding.
- **Machine learning**: a way of building AI by learning patterns from examples instead of hand-written rules.
- **Model**: the learned pattern-finder that machine learning produces.
- **Generative AI**: AI that creates new content such as text, images, audio or code.
- **Chatbot / AI assistant**: a generative AI you talk to by typing or speaking, such as Claude or ChatGPT.

???refs
- [Elements of AI](https://www.elementsofai.com/) — a free, non-technical introduction to AI from the University of Helsinki and MinnaLearn.
- [Anthropic Academy: AI Fluency, Framework & Foundations](https://anthropic.skilljar.com/ai-fluency-framework-foundations) — Anthropic's free course on using AI effectively, ethically and safely, with a certificate after the final assessment.
- [OpenAI Academy](https://academy.openai.com/) — OpenAI's free courses and guides on using ChatGPT for study and work (sign in with a ChatGPT account to track progress).
???

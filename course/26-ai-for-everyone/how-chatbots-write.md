# How a chatbot writes: one word at a time

When you ask Claude or ChatGPT a question, the answer appears word by word, as if someone is typing. That is not just a visual effect. It is genuinely how the AI works: it writes **one small piece at a time, each time predicting what should come next**. Once you understand this one idea, almost everything about chatbots (their strengths, their weird mistakes, why prompts matter) starts to make sense.

## The world's most advanced autocomplete

Your phone keyboard suggests the next word as you type. Type "See you" and it suggests "tomorrow", "soon" or "later". It learned that from lots of messages.

A large language model does the same thing, but trained on a gigantic amount of text (books, websites, articles, code) and with a far deeper sense of context. Give it "The capital of France is" and the most likely next word is "Paris". Give it a whole question, and it predicts the first word of a good answer, then the next, then the next.

```mermaid
flowchart LR
    A["Your question"] --> B["Model predicts<br/>next piece"]
    B --> C["Add that piece<br/>to the text"]
    C --> D{"Answer<br/>finished?"}
    D -->|"No"| B
    D -->|"Yes"| E["Show the reply"]
```

Each time round the loop, the model looks at **everything so far** (your question plus the reply it has written up to that point) and predicts the next piece. That is why it can keep a long answer on topic.

## It picks from probabilities

The model does not know a single "right" next word. It calculates a **probability** for many possible next words. For "I had cereal for ___", it might think:

| Possible next word | Chance |
|---|---|
| breakfast | 82% |
| dinner | 9% |
| lunch | 6% |
| fun | 1% |

Usually it picks a likely word, but not always the single top one. A setting often called **temperature** controls how adventurous it is:

- **Low temperature**: almost always the most likely word. Answers are predictable and consistent. Good for facts and code.
- **High temperature**: more willing to pick less likely words. Answers are more varied and creative, but can drift off track.

This is why asking the **same question twice can give different answers**. There is a bit of chance in every reply. Chat apps let you **regenerate** a reply to get a different version.

:::lab Try it: Next-Word Predictor
Open the [Next-Word Predictor lab](#/labs/ai-nextword). It contains a tiny language model trained on a few short stories. You start a sentence, see the probability bars for the next word, and pick words to build a sentence. Then turn the temperature up and down to see why chatbots can be both reliable and surprising.
:::

## How it learned to predict so well

A chatbot is built in stages:

```mermaid
flowchart LR
    S1["1. Pre-training<br/>Read a huge amount of text,<br/>practise predicting the next word"] --> S2["2. Fine-tuning<br/>Learn from examples of<br/>good conversations"]
    S2 --> S3["3. Human feedback<br/>People rate answers;<br/>model learns to be helpful,<br/>honest and harmless"]
    S3 --> S4["4. The assistant<br/>you chat with"]
```

1. **Pre-training.** The model reads trillions of words and practises one thing billions of times: guess the next word, check, adjust. To get good at this, it has to absorb grammar, facts, writing styles, and even some reasoning patterns, because those all help predict text.
2. **Fine-tuning.** A pre-trained model just continues text. Ask it a question and it might reply with more questions. So it is then trained on examples of good assistant conversations: question in, helpful answer out.
3. **Learning from human feedback.** People compare and rate answers. The model is adjusted toward replies people judged helpful, honest and safe. Companies also use written principles; Anthropic, for example, trains Claude with a written set of values it calls a constitution.

## Why this explains the strange behaviour

Knowing "it predicts the next piece of text" explains a lot:

**It sounds confident even when wrong.** The model is trained to produce text that *sounds* like a good answer. If it has no real knowledge of something, it can still produce fluent, confident-sounding text. That is the root of **hallucinations** (lesson 6).

**Your wording changes the answer.** Because it predicts from everything you wrote, a clearer question with more detail leads to better predictions. That is the whole idea behind **prompting**, which Module 2 teaches.

**It can be bad at counting letters and exact maths.** The model sees text in chunks called tokens (next lesson), not individual letters, and it predicts answers rather than calculating them. Modern assistants often fix this by using a calculator or running code as a tool, but it is a good reminder to check numbers.

**It does not look things up by default.** Unless the app gives it a web search tool, the answer comes from patterns it learned in training, not from checking a source.

:::tip Thinking before answering
Newer models can spend extra time "thinking": writing out working steps privately before giving the final answer. Apps call this **reasoning**, **extended thinking** or **thinking mode**. It is still next-word prediction, but spending more steps on a hard problem (maths, planning, code) usually gives better answers. It is slower, so you do not need it for simple questions.
:::

## What is a "model" vs. an "app"?

People mix these up, so be clear:

- The **model** is the trained AI itself, for example a Claude model or a GPT model. It is the "brain" that predicts text.
- The **app** (the Claude app, the ChatGPT app, a website) is the program you use. It sends your messages to the model and adds extras: chat history, file uploads, web search, memory, voice.

Companies release new, improved models regularly and give them names and version numbers. Apps usually let you choose between a faster, cheaper model and a slower, smarter one. You will learn how in the Claude and ChatGPT modules.

:::challenge Test yourself
You ask a chatbot the same question twice and get two slightly different answers. Is it broken?

<details><summary>Show answer</summary>No. The model picks each next word from probabilities with a little randomness (controlled by <strong>temperature</strong>), so replies vary. For important facts, that variation is one more reason to check the answer against a reliable source.</details>
:::

:::challenge Explain it simply
In one or two sentences, explain to a younger student how a chatbot writes its answer.

<details><summary>Show a model answer</summary>"It's like a super-powered autocomplete. It read a huge amount of writing, and now it guesses the next word of a good answer, adds it, and keeps guessing until the answer is done."</details>
:::

## Key terms

- **Next-word (next-token) prediction**: how a language model writes, one piece at a time.
- **Probability**: how likely the model thinks each possible next piece is.
- **Temperature**: a setting that controls how predictable or creative the word choices are.
- **Pre-training**: the first, huge training stage on general text.
- **Fine-tuning**: extra training on examples of the behaviour you want.
- **Reasoning / thinking mode**: a model working through steps before answering a hard question.

???refs
- [Hugging Face LLM Course](https://huggingface.co/learn/llm-course) — a free, more technical course on how language models and tokenizers work, for when you are ready to go deeper.
- [Claude's Constitution (Anthropic)](https://www.anthropic.com/news/claudes-constitution) — how Anthropic uses a written set of principles to shape Claude's behaviour during training.
- [Generative AI for Beginners (Microsoft)](https://github.com/microsoft/generative-ai-for-beginners) — a free, open lesson series on generative AI and building with it.
???

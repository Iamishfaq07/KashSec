# Why AI makes things up, and how to check it

AI chatbots can be wrong in a way that is new and a bit sneaky. A calculator either works or it does not. A chatbot can give you an answer that is fluent, confident, nicely formatted, and **completely invented**. This lesson shows why that happens, what it looks like, and a simple routine to catch it. This is the most important safety skill in the whole path.

## What is a hallucination?

When an AI states something false as if it were true, people call it a **hallucination**. Common examples:

- A **fake source**: a book, article or court case with a real-sounding title that does not exist.
- A **wrong fact** stated confidently: the wrong year, the wrong person, the wrong number.
- A **made-up link** that leads nowhere.
- A **fake quote** put in a real person's mouth.
- **Code** that calls a function or package that does not exist.

The danger is not that the AI is sometimes wrong. People are sometimes wrong too. The danger is that **wrong answers look exactly like right answers**.

## Why it happens

Remember from lesson 4: a chatbot predicts what a good answer *looks like*, one token at a time. It was trained to produce fluent, helpful-sounding text.

```mermaid
flowchart TD
    Q["You ask about something rare,<br/>recent or very specific"] --> K{"Did the model learn<br/>this clearly in training?"}
    K -->|"Yes"| G["Usually a good answer"]
    K -->|"No, or only vaguely"| P["It still predicts text<br/>that LOOKS like an answer"]
    P --> H["Fluent, confident,<br/>possibly invented"]
```

Hallucinations are most likely when:

| Risky situation | Why |
|---|---|
| **Very specific details** (exact numbers, dates, quotes, page numbers) | Patterns are fuzzy for exact details |
| **Rare or local topics** (a small town, a new club, an obscure person) | Little training data |
| **Recent events** | After the model's **knowledge cutoff** |
| **Asking for sources or links** without web search | It may generate plausible-looking ones |
| **A question that assumes something false** ("Why did Einstein win two Nobel Prizes?") | It may go along with your wrong assumption |

Modern models hallucinate much less than early ones, and they are trained to say "I'm not sure" more often. Web search tools help a lot too. But no AI is hallucination-free, so the checking habit stays essential.

## Other ways AI gets things wrong

Hallucination is not the only problem:

- **Out-of-date information.** The model's knowledge stops at its cutoff date. Prices, laws, software versions and news change.
- **Bias.** It learned from human writing, which contains human biases and stereotypes.
- **Agreeing too easily.** Some models tend to agree with you, even when you are wrong, because agreeable answers were often rated well. Experts call this **sycophancy**. If you push back ("Are you sure? I think it's X"), a model may switch to your wrong answer.
- **Maths slips.** Predicting digits is not the same as calculating. Good apps use a calculator or code tool; always double-check important numbers.
- **Misreading your question.** A vague prompt can be understood differently from what you meant.

## The CHECK routine

Use this every time the answer matters (homework, health, money, legal questions, code you will run, anything you will share or publish):

```mermaid
flowchart LR
    C["CONSIDER the stakes:<br/>does it matter if this is wrong?"] --> H["HUNT for claims:<br/>names, numbers, dates, quotes, links"]
    H --> E["EVIDENCE:<br/>check each against a<br/>reliable source"]
    E --> C2["CROSS-EXAMINE:<br/>ask the AI how sure it is<br/>and what could be wrong"]
    C2 --> K["KEEP or fix:<br/>use only what you verified"]
```

1. **Consider the stakes.** A movie suggestion can be wrong; a medicine dose cannot.
2. **Hunt for claims.** List the specific checkable facts in the answer.
3. **Evidence.** Check each one in a reliable source: an official website, a textbook, your teacher, a well-known reference. Click every link the AI gives and confirm it says what the AI claimed.
4. **Cross-examine.** Ask: "How confident are you? Which parts might be wrong? What would change your answer?" A good model will flag weak spots.
5. **Keep or fix.** Use the verified parts. Correct or drop the rest.

:::lab Try it: Fact-Check the AI
Open the [Fact-Check the AI lab](#/labs/ai-factcheck). You get three AI answers on study topics. Each contains some true statements and some hallucinations. Mark every claim as trustworthy or suspicious, then see what a careful checker would have caught.
:::

## Prompts that reduce mistakes

You can lower the risk before the answer even arrives:

| Instead of… | Try… |
|---|---|
| "Give me 5 sources about volcanoes." | "Search the web and give me 5 sources about volcanoes with working links. Only include sources you actually found." |
| "What's the answer?" | "Explain your reasoning step by step, then give the answer." |
| "Why did X happen?" (if unsure X happened) | "Did X happen? If so, why?" |
| Asking about a long document from memory | Upload the document and say: "Answer only from this document. Quote the part you used." |
| Accepting a confident answer | "If you are not sure, say so instead of guessing." |

:::danger Never fully trust AI for these without a qualified human
Medical decisions, legal advice, financial decisions, and safety-critical instructions (electrics, chemicals, machinery). AI can help you understand a topic and prepare questions, but the final decision belongs to a qualified professional.
:::

:::challenge Test yourself
An AI gives you a quote: *"Education is the most powerful weapon which you can use to change the world." (Nelson Mandela, 1990, speech in Boston)*. Which parts should you check?

<details><summary>Show answer</summary>Every specific claim: that the quote is <strong>worded exactly</strong> like that, that it was <strong>Mandela</strong>, the <strong>year</strong>, and the <strong>place/occasion</strong>. Quotes are a classic area for small or big invention, so confirm in a reliable source before using it in an essay.</details>
:::

:::challenge Spot the trap
You ask: "Summarise the main findings of the 2019 study proving that goldfish have a 3-second memory." The AI happily summarises it. What went wrong?

<details><summary>Show answer</summary>Your question <strong>assumed something false</strong> (the 3-second goldfish memory is a myth; studies show goldfish remember for months). The AI went along with your premise and may have invented a study. Ask neutral questions: "Is it true that goldfish have a 3-second memory? What does research say?"</details>
:::

## Key terms

- **Hallucination**: a false statement an AI presents as true.
- **Knowledge cutoff**: the date after which the model has no training data.
- **Sycophancy**: an AI's tendency to agree with the user even when the user is wrong.
- **Verification**: checking a claim against a reliable, independent source.
- **High-stakes question**: one where a wrong answer could cause real harm or cost.

???refs
- [Anthropic Academy: AI Fluency, Framework & Foundations](https://anthropic.skilljar.com/ai-fluency-framework-foundations) — Anthropic's free course on using AI effectively, ethically and safely, with a certificate after the final assessment.
- [OpenAI Academy](https://academy.openai.com/) — OpenAI's free courses and guides on using ChatGPT for study and work (sign in with a ChatGPT account to track progress).
- [AI Fluency for Students (Anthropic Academy)](https://anthropic.skilljar.com/ai-fluency-for-students) — applies AI Fluency to studying, including checking and owning your work. Take the foundations course first.
???

# How machines learn from examples

In the last lesson you learned that AI learns patterns from examples instead of following hand-written rules. This lesson opens the box a little: what does "learning" actually mean for a computer? You will see that the idea is simple, and then you will teach a tiny machine yourself in a lab.

## Learning like a child does

Think about how a small child learns what a dog is. Nobody gives them a rulebook. A parent points and says "dog" many times: a big dog, a small dog, a fluffy dog, a dog in a picture book. After enough examples, the child can spot a dog they have never seen before. Sometimes they get it wrong ("Dog!" at a sheep), get corrected, and improve.

Machine learning works in a very similar way:

1. **Show examples** with the right answer attached.
2. **Let the computer guess** the answer.
3. **Measure how wrong** the guess was.
4. **Adjust slightly** to be less wrong next time.
5. **Repeat** thousands or millions of times.

```mermaid
flowchart LR
    A["Example + correct answer<br/>(photo labelled 'cat')"] --> B["Model makes a guess"]
    B --> C{"Was the guess right?"}
    C -->|"No"| D["Adjust the model a little"]
    C -->|"Yes"| E["Keep what works"]
    D --> A
    E --> A
```

That repeating loop is called **training**. The examples are called **training data**, and the right answers attached to them are called **labels**.

## Features: what the machine looks at

A computer does not see a fruit the way you do. It sees numbers. So we describe each example with measurable details called **features**.

Imagine teaching a machine to tell apples from bananas using just two features:

| Fruit | Length (cm) | Roundness (0 to 10) | Label |
|---|---|---|---|
| Fruit 1 | 8 | 9 | Apple |
| Fruit 2 | 19 | 2 | Banana |
| Fruit 3 | 7 | 8 | Apple |
| Fruit 4 | 21 | 3 | Banana |

If you plot these on a graph, the apples cluster in one corner (short and round) and the bananas in another (long and not round). Now a new fruit arrives: 9 cm long, roundness 8. Which group is it closest to? The apples. So the machine predicts **apple**.

That is a real machine-learning method called **nearest neighbour**: find the training examples most like the new one, and copy their label. Real AI uses much more complex methods and millions of features, but the core idea is the same: **similar inputs get similar answers**.

:::lab Try it: Teach the Machine
Open the [Teach the Machine lab](#/labs/ai-teach). You place example fruits on a chart, label them, and watch the machine colour in which areas it would call "apple" or "banana". Then test it with new fruits and see what happens when your examples are too few or wrongly labelled.
:::

## Why the examples matter so much

Because the machine learns *only* from its examples, the examples decide everything. Three problems come up again and again:

**1. Too few examples.** With only two apples to learn from, the machine has a very rough idea of "apple". It will make lots of mistakes on new fruit.

**2. Wrong labels.** If someone accidentally labels a banana as an apple, the machine learns that mistake. Bad data in, bad answers out. People call this **garbage in, garbage out**.

**3. Unbalanced or biased examples.** If a face-recognition system is trained mostly on photos of one group of people, it may work well for them and badly for everyone else. The machine is not being unfair on purpose; it simply never saw enough examples of the others. This is called **bias**, and it is one of the biggest real-world problems with AI.

:::warn Bias is a real-world problem
AI systems have been used to screen job applications, approve loans and help police identify people. When the training data was unbalanced, some groups were treated worse. This is why responsible AI teams test their models on many different kinds of people before releasing them.
:::

:::lab Try it: Bias Detective
In the [Bias Detective lab](#/labs/ai-bias), filter a hiring AI's decisions, measure the gap between groups and choose the fixes that actually help.
:::

## Training vs. using: two different moments

There are two separate stages in an AI model's life:

```mermaid
flowchart LR
    subgraph T["1. Training (done once, very expensive)"]
      D1["Huge amount of data"] --> M1["Model learns patterns"]
    end
    subgraph U["2. Using it (every time you ask)"]
      Q["Your new question"] --> M2["Trained model"] --> A["Prediction / answer"]
    end
    M1 -->|"the finished model"| M2
```

- **Training** happens before you ever see the AI. For a big chatbot, it can take months on thousands of powerful computers.
- **Using** the model (experts call it **inference**) happens every time you ask it something. It only takes a moment.

This is important for chatbots: when you chat with Claude or ChatGPT, **you are not training it in that moment**. It is using what it already learned. That is also why a model has a **knowledge cutoff**, a date after which it knows nothing unless it can search the web.

## Three ways machines learn

You will hear these names. You only need the basic idea:

| Type | How it learns | Example |
|---|---|---|
| **Supervised learning** | From examples with correct labels | Spam filter trained on emails marked "spam" or "not spam" |
| **Unsupervised learning** | Finds groups in data with no labels | A shop grouping customers by shopping habits |
| **Reinforcement learning** | Tries actions and gets rewards or penalties | An AI learning to play a game by winning and losing |

Modern chatbots use a mix. They first learn from enormous amounts of text, then people rate their answers ("this reply was helpful, that one was harmful") to make them more helpful and safer. That rating step is a form of reinforcement learning, often called **learning from human feedback**.

:::challenge Test yourself
A cat-photo detector was trained only on photos of orange cats. It fails on black cats. What went wrong, and how would you fix it?

<details><summary>Show answer</summary>The training data was <strong>unbalanced</strong>: the model never saw enough black (or grey, or white) cats, so it learned "orange" as part of "cat". The fix is to add many more varied examples, covering every colour, size and angle, and retrain.</details>
:::

:::challenge True or false?
"Every time I chat with an AI assistant, it learns from me in real time and gets smarter."

<details><summary>Show answer</summary><strong>False</strong> (for the model itself). The model was trained before you used it. Some apps have a separate <em>memory</em> feature that saves notes about you, and some companies may use chats to train <em>future</em> models depending on your settings, but the model is not re-learning during your conversation.</details>
:::

## Key terms

- **Training**: the repeated guess-check-adjust loop that builds a model from examples.
- **Training data**: the examples a model learns from.
- **Label**: the correct answer attached to a training example.
- **Feature**: a measurable detail the model looks at, such as length or colour.
- **Bias**: unfair or uneven results caused by unbalanced training data.
- **Inference**: using a trained model to answer a new question.
- **Knowledge cutoff**: the date the model's training data ends.

???refs
- [Elements of AI](https://www.elementsofai.com/) — a free, non-technical introduction to AI from the University of Helsinki and MinnaLearn.
- [Google Machine Learning Crash Course](https://developers.google.com/machine-learning/crash-course) — Google's free introduction to machine learning with interactive visualisations.
- [AI for Everyone (DeepLearning.AI)](https://www.coursera.org/learn/ai-for-everyone) — Andrew Ng's beginner course on what AI can and cannot do; free to audit on Coursera.
???

# Your first AI chat: a guided tour

Time to actually use an AI assistant. This lesson walks you through your first conversation step by step, explains every button you will see, and gives you a set of starter tasks. The steps work for both **Claude** and **ChatGPT**; the next modules go deeper into each one.

## Step 1: Pick an assistant and sign up safely

| Assistant | Made by | Where to get it |
|---|---|---|
| **Claude** | Anthropic | claude.ai in a browser, or the official Claude app for phone or computer |
| **ChatGPT** | OpenAI | chatgpt.com in a browser, or the official ChatGPT app |

Both have a **free plan** that is plenty for this course. Paid plans give higher usage limits, the most capable models and extra features.

Safe sign-up checklist:

1. **Type the address yourself** or use the official app store listing. Lookalike sites and fake "AI" apps are common.
2. **Use a strong, unique password**, or sign in with an account that already has one, and turn on two-step verification where offered.
3. **Check the age rules.** These services set minimum ages (often 18, or 13+ with a parent's permission for some services). Students under the minimum age should only use AI through tools their school provides.
4. **Open the settings once** and look at the privacy and data controls (lesson 7). Decide whether you want chats used to improve models.

## Step 2: Learn the screen

Almost every AI chat app has the same parts:

```mermaid
flowchart TB
    subgraph APP["A typical AI chat screen"]
      direction LR
      subgraph SIDE["Sidebar"]
        NC["+ New chat"]
        HIS["Chat history"]
        PRJ["Projects"]
        SET["Settings / profile"]
      end
      subgraph MAIN["Main area"]
        MOD["Model picker<br/>(fast vs. smart)"]
        CONV["The conversation"]
        ACT["Under each reply:<br/>copy · retry · thumbs up/down"]
        BOX["Message box<br/>+ attach file · tools · voice"]
      end
    end
```

| Part | What it does | When to use it |
|---|---|---|
| **New chat** | Starts with an empty context | Every time you change topic |
| **Chat history** | Your past conversations | Continue an old task; delete chats you don't need |
| **Model picker** | Choose which model answers | Faster model for simple tasks, smarter one for hard ones |
| **Attach (+ or paperclip)** | Upload files or images | Ask about a worksheet, PDF or photo |
| **Tools / search** | Turn on web search and other tools | Recent facts, sources, links |
| **Voice** | Speak instead of typing | Practising languages, hands-free questions |
| **Copy** | Copies the reply | Paste into your notes |
| **Retry / regenerate** | Writes a new version of the reply | First answer wasn't good |
| **Edit your message** | Change what you asked and get a new reply | You realise your question was unclear |
| **Thumbs up / down** | Feedback to the company | Optional; may share that chat for review |

## Step 3: Send your first message

Start with something low-stakes. Try exactly this:

> Hi! I'm completely new to AI. In 5 short bullet points, explain what you can help a student with, and 3 things I should NOT rely on you for.

Read the reply. Notice how it formats the answer and whether its warnings match what you learned in lessons 6 and 7.

## Step 4: Have a real conversation

The magic of chat is the **follow-up**. You don't need a perfect first question; you steer as you go.

```mermaid
sequenceDiagram
    participant You
    participant AI
    You->>AI: Explain what a computer virus is.
    AI-->>You: (a long, detailed answer)
    You->>AI: Shorter please, and use an example a 12-year-old would get.
    AI-->>You: (a short answer with a simple example)
    You->>AI: Great. Now give me 3 quiz questions on that, one at a time.
    AI-->>You: Question 1...
```

Useful follow-ups to remember:

- "Shorter." / "More detail on point 2."
- "Explain it with an example." / "Use a table."
- "I don't understand the part about X."
- "Give me a quiz on this, one question at a time, and wait for my answer."
- "What would someone who disagrees say?"

## Step 5: Try these starter tasks

Pick three and try them. Each one practises a different skill.

| Task | Try typing | Skill |
|---|---|---|
| Understand a topic | "Explain how Wi-Fi works using a postal service analogy." | Explaining |
| Study | "Make 5 flashcards on the water cycle in a question / answer table." | Studying |
| Write | "Help me write a polite email asking my teacher for a deadline extension. Ask me questions first." | Drafting |
| Organise | "I have homework in maths, history and science this week. Help me make a simple study plan." | Planning |
| Look at an image | Attach a photo of a plant: "What plant might this be? How sure are you?" | Multimodal |
| Check a fact | "Is it true that we only use 10% of our brains? Explain the evidence." | Fact-checking |

:::lab Try it: your first-chat checklist
Do this in Claude or ChatGPT, then tick each item off:
1. Start a new chat and send the Step 3 message.
2. Ask a follow-up that makes the answer shorter.
3. Use **retry/regenerate** once and compare the two versions.
4. **Edit** one of your messages to ask it differently.
5. Ask it a fact question and use the **CHECK** routine from lesson 6 on the answer.
6. Find the privacy settings and the chat history, and delete one test chat.
:::

## Step 6: Manage your chats

- **One topic per chat.** It keeps the context clean (lesson 5).
- **Rename** important chats so you can find them later.
- **Delete** chats with anything personal you shared by mistake.
- **Use temporary chats** for one-off questions you don't want saved.

## Learn from the makers: free official courses

The companies that build these assistants publish free courses, and they are the best place to go after this path. This course is designed to work alongside them: we teach the ideas from zero with labs, and their courses show the newest features straight from the source.

| Course | From | Best for | Certificate |
|---|---|---|---|
| **AI Fluency: Framework & Foundations** | Anthropic Academy | Everyone: using AI effectively, ethically and safely | Yes, after the final assessment |
| **AI Fluency for Students** | Anthropic Academy | Students using AI for learning (after the foundations course) | Yes |
| **Claude 101** and other Claude courses | Anthropic Academy | Getting the most out of Claude; later, Claude Code and the API | Yes, on completion |
| **OpenAI Academy** courses | OpenAI | Using ChatGPT for study and work | Badges on some courses (not formal certifications) |
| **Elements of AI** | University of Helsinki | A deeper non-technical look at what AI is | Yes |

All of these are free at the time of writing. Course lists change often, so check the catalogues linked at the bottom of this lesson. Modules on Claude and ChatGPT later in this path point you to the matching official course for each topic.

## Common beginner mistakes

| Mistake | Better habit |
|---|---|
| Asking one vague word ("volcanoes") | Say what you want: "Explain how volcanoes form, in 5 bullet points." |
| Accepting the first answer | Follow up, retry, or rephrase |
| Keeping one endless chat for everything | New chat per topic |
| Pasting private details | Use placeholders (lesson 7) |
| Believing every fact | CHECK anything that matters (lesson 6) |

You now know what AI is, how it writes, where it goes wrong, and how to use it safely. **Module 2** turns you from a casual user into a skilled one by teaching you to write excellent prompts.

:::challenge Test yourself
Your chat about a history project has turned into a chat about a maths test. The answers are getting muddled. Which button should you use?

<details><summary>Show answer</summary><strong>New chat.</strong> A fresh chat gives the AI an empty context, so old history messages can't confuse the maths answers.</details>
:::

:::challenge Which button?
The AI misunderstood because your question was unclear. What is the quickest fix?

<details><summary>Show answer</summary><strong>Edit your message</strong> to make it clearer and resend it. That replaces the confused reply instead of adding more back-and-forth to the context.</details>
:::

## Key terms

- **New chat**: a conversation that starts with an empty context.
- **Regenerate / retry**: ask for a fresh version of the last reply.
- **Model picker**: the menu that chooses which AI model answers.
- **Attachment**: a file or image you upload into the chat.
- **Follow-up**: a message that steers the previous answer.
- **Temporary chat**: a chat that isn't saved to your history.

???refs
- [Anthropic Academy](https://anthropic.skilljar.com/) — Anthropic's free course catalogue: start with Claude 101 and AI Fluency; Claude Code and API courses come later in this path.
- [OpenAI Academy](https://academy.openai.com/) — OpenAI's free courses and guides on using ChatGPT for study and work (sign in with a ChatGPT account to track progress).
- [Claude Help Center](https://support.claude.com/) and [ChatGPT Help Center](https://help.openai.com/) — official, current answers on features, plans and settings.
???

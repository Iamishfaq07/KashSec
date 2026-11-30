# ChatGPT personalisation, memory and Projects

Just like Claude (lesson 16), ChatGPT can remember who you are and how you like answers, and can organise your work into Projects. This lesson walks through **custom instructions and personality**, **memory**, **Projects** and **Temporary Chat**, and shows which to use when.

## It's still all context

The same principle applies as in lesson 16: each feature is saved text that ChatGPT adds to the context window at the start of a chat.

```mermaid
flowchart LR
    subgraph CTX["What ChatGPT sees at the start of a chat"]
      CI["Custom instructions<br/>+ chosen personality"]
      M["Relevant memories"]
      PI["Project instructions + files<br/>(inside a Project)"]
      Y["Your message"]
    end
    CTX --> R["ChatGPT's reply"]
```

## 1. Custom instructions and personality

In **Settings → Personalisation** (names may change) you'll find:

- **Custom instructions**: what ChatGPT should know about you, and how you'd like it to respond.
- **Personality / tone options**: preset styles such as more concise, more friendly or more professional.

Use the student template from lesson 14:

```text
About me: I'm a 15-year-old student studying biology, chemistry, maths and
history. I'm a beginner at programming.

How to respond: Explain simply first, then go deeper if I ask. Use short
paragraphs and bullet points. Use British English. For homework, guide me
with hints and questions instead of full answers. Say when you're unsure.
```

Never put passwords, addresses or other private details here: it's added to every chat.

## 2. Memory

ChatGPT's **memory** has two parts (exact names change over time):

| Type | What it does |
|---|---|
| **Saved memories** | Specific facts you or ChatGPT saved, e.g. "is studying for chemistry exams in June". You can view and delete each one. |
| **Chat history reference** | ChatGPT can draw on your past chats to personalise answers, even without a saved memory. |

You're in control:

- Say **"Remember that…"** to save something, or **"Forget that…"** to remove it.
- Ask **"What do you remember about me?"**
- **Manage or delete** memories in Settings, or **turn memory off**.
- Use **Temporary Chat** when you don't want a conversation to use or create memories.

:::warn Review your memories
Old or wrong memories quietly shape future answers. Check your saved memories now and then, delete anything private or out of date, and remember that anything in memory can resurface in later chats. Path 18's lesson on memory poisoning explains why attackers target AI memory.
:::

## 3. Projects

A **Project** in ChatGPT groups chats, files and instructions for one goal, the same idea as Claude Projects:

```mermaid
flowchart TB
    P["Project: History revision"] --> I["Instructions:<br/>'Quiz me from my notes,<br/>one question at a time.'"]
    P --> F["Files:<br/>notes, syllabus, past papers"]
    P --> C["Chats about each topic"]
    P --> M["Project memory<br/>(can be kept separate<br/>from your other chats)"]
```

### Setting one up

1. In the sidebar choose **New project**, give it a name and (optionally) an icon.
2. Add **instructions**:
   ```text
   You are my history revision tutor. Use only the files in this project.
   Ask one question at a time and wait for my answer. Give a hint before
   the answer. End each session with what I should review.
   ```
3. **Upload files**: your own notes and the syllabus (only material you're allowed to share).
4. Start chats inside the Project, or move existing chats into it.

Projects can usually be set to keep **memory separate** from your other chats, so your history revision doesn't bleed into, say, your personal chats. Some plans also let you **share** a Project with classmates.

## 4. Temporary Chat

**Temporary Chat** is ChatGPT's "private window":

- it's **not saved** to your chat history;
- it **doesn't use or create memories**;
- it's **not used to train** models.

(For safety reasons, OpenAI may keep a copy for a short period before deleting it; check the help centre for current details.) Use it for one-off questions you don't want shaping future answers, or anything slightly personal.

## Which feature when?

| You want… | Use |
|---|---|
| ChatGPT to always know your level and style | **Custom instructions** + personality |
| Useful facts remembered over time | **Memory** (review it) |
| A workspace with notes and rules for one subject | **A Project** |
| A one-off question that leaves no trace in history or memory | **Temporary Chat** |
| The same setup reused by others, or a shareable tool | **A custom GPT** (next lesson) |

## Comparing with Claude

| Idea | Claude | ChatGPT |
|---|---|---|
| Always-on preferences | Profile preferences + styles | Custom instructions + personality |
| Long-term memory | Memory (viewable, editable) | Saved memories + chat history reference |
| Workspace per subject | Projects | Projects |
| Chats kept out of history | Incognito/private chat option | Temporary Chat |
| Reusable configured assistant | Projects, skills | Custom GPTs |

The names differ; the ideas are the same. Once you understand them in one app, you can find them in any app.

:::lab Try it: Build a Custom GPT
Projects are for *you*. The [Custom GPT Builder lab](#/labs/ai-gptbuilder) shows the next step: packaging instructions and files into an assistant other people can use.
:::

:::challenge Test yourself
You asked ChatGPT about a personal health worry and don't want it showing up in future suggestions. What should you have used, and what can you do now?

<details><summary>Show answer</summary><strong>Temporary Chat</strong> would have kept it out of history and memory. Now: delete the chat, check <strong>Settings → Personalisation → Memory</strong> and delete any related memory. For real health concerns, also speak to a doctor or a trusted adult.</details>
:::

:::challenge Project or memory?
You want ChatGPT to quiz you only from your chemistry notes. Should you rely on memory or create a Project?

<details><summary>Show answer</summary><strong>A Project.</strong> It holds your notes as files and has instructions like "use only these files", applied to every chat inside it. Memory stores small facts about you, not your course material.</details>
:::

## Key terms

- **Custom instructions**: saved information and response preferences ChatGPT uses in every chat.
- **Personality**: a preset tone for ChatGPT's replies.
- **Saved memories**: specific facts ChatGPT keeps about you, viewable and deletable.
- **Chat history reference**: ChatGPT drawing on past chats to personalise answers.
- **Project**: a workspace with its own instructions, files and chats.
- **Temporary Chat**: a chat kept out of history, memory and training.

???refs
- [ChatGPT Help Center](https://help.openai.com/) — current guides to custom instructions, memory, Projects and Temporary Chat.
- [OpenAI Data Controls FAQ](https://help.openai.com/en/articles/7730893-data-controls-faq) — how training settings and Temporary Chat work.
- [OpenAI Academy](https://academy.openai.com/) — free courses on getting more from ChatGPT.
???

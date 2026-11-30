# Claude Projects, preferences and memory

In lesson 14 you saw that typing the same background into every chat gets tiring. Claude solves this with three features: **profile preferences** (about you, for every chat), **Projects** (a workspace for one subject) and **memory** (things Claude remembers across chats). This lesson shows how each works, when to use which, and how to stay in control of what Claude knows.

## Remember: it's all context

Every one of these features works the same way underneath: the app adds saved text to the **context window** (lesson 5) at the start of a chat. Understanding that makes them easy to control.

```mermaid
flowchart LR
    subgraph CTX["What Claude sees at the start of a chat"]
      P["Your profile preferences"]
      M["Relevant memory"]
      PI["Project instructions<br/>(if inside a Project)"]
      PK["Project files<br/>(if inside a Project)"]
      Y["Your message"]
    end
    CTX --> R["Claude's reply"]
```

## 1. Profile preferences: who you are, everywhere

In **Settings → Profile** (names may change) you can tell Claude about yourself and how you like answers. It's the same idea as the custom instructions template from lesson 14:

```text
I'm a 15-year-old student studying for my GCSEs (biology, chemistry, maths,
history). Explain things simply first, then add detail if I ask. Use British
English. When I ask for homework help, guide me with hints rather than full
answers.
```

Keep it short and **never include private details** like your address or passwords.

## 2. Projects: one workspace per subject

A **Project** is a folder-like workspace with:

- **Project instructions**: rules that apply to every chat in that project.
- **Project knowledge / files**: documents Claude can read in every chat (your notes, a syllabus, a reading list).
- **Its own chats**, kept together.

```mermaid
flowchart TB
    PR["Project: Biology revision"] --> I["Instructions:<br/>'Quiz me, one question at a time.<br/>Use only my notes.'"]
    PR --> K["Files:<br/>class notes, syllabus,<br/>past-paper questions"]
    PR --> C1["Chat: Cells"]
    PR --> C2["Chat: Respiration"]
    PR --> C3["Chat: Ecology quiz"]
```

### Setting up a revision Project, step by step

1. In the sidebar choose **Projects → New project** and name it ("Biology revision").
2. Add **instructions**, for example:
   ```text
   You are my biology revision tutor. Use ONLY the files in this project.
   Quiz me one question at a time and wait for my answer. If I'm wrong,
   give a hint before the answer. At the end of each session, list what I
   should review.
   ```
3. Upload **files**: your own notes, the syllabus, a list of key terms. (Only upload material you're allowed to share, lesson 7.)
4. Start a chat inside the Project: *"Quiz me on cells."*

Now every chat in the Project already knows your goal, rules and materials. Recent versions of Claude also give each Project its own memory and a library of the files and artifacts you've made there.

### Good Project ideas for students

| Project | Instructions idea | Files |
|---|---|---|
| A school subject | "Quiz me; use only my notes." | Notes, syllabus |
| A big assignment | "Help me plan and give feedback, never write it for me." | Assignment brief, marking criteria |
| Learning to code | "Explain code line by line for a beginner." | Your practice files |
| A club or society | "Help me write friendly posts and plan events." | Club calendar, past posts |

:::lab Try it: Grounded Answer Builder
Projects work best when the AI answers from the right parts of your files. In the [Grounded Answer Builder lab](#/labs/ai-grounding), pick which notes an AI should see, check its citations, and keep a hidden instruction out of its context.
:::

## 3. Memory: what Claude remembers about you

**Memory** lets Claude remember useful things from past chats (for example "is preparing for a chemistry exam in June", "prefers bullet points") and use them in later conversations. It can save you repeating yourself.

You stay in control:

- **View and edit** what Claude remembers in Settings.
- **Ask directly**: *"What do you remember about me?"* or *"Forget that I mentioned my sister's name."*
- **Turn memory off** entirely if you prefer.
- Inside a **Project**, Claude uses that Project's memory plus your general memory, but not other Projects' memory, which keeps subjects separate.
- Some chats can be kept **out of history and memory** (look for an incognito or private chat option) for one-off sensitive questions.

:::warn Memory is powerful, so check it
A wrong or outdated memory can quietly shape every future answer. Look at your saved memory now and then, and delete anything that's wrong, private, or no longer true. Security fact: attackers try to plant false memories through documents an assistant reads, which is why Claude only saves memory in controlled ways. (Path 18 covers this "memory poisoning" in depth.)
:::

## Which feature should I use?

| You want… | Use |
|---|---|
| Claude to always know your level and style | **Profile preferences** |
| A focused workspace with notes and rules for one subject | **A Project** |
| Claude to pick up useful facts about you over time | **Memory** (review it regularly) |
| A quick question you don't want saved | **A private/incognito chat**, if available, or delete it after |
| A one-off task | **A normal new chat** |

## Styles: how Claude writes

Separately from *what* Claude knows, **styles** control *how* it writes: concise, explanatory, formal, or a **custom style** you create by describing it or uploading an example of writing you like. Use "Concise" for quick revision and "Explanatory" when learning something new.

:::lab Try it: Which Claude feature?
In the [Which Claude Feature? lab](#/labs/ai-claudepicker), look for the situations where a Project, preferences or memory is the best answer.
:::

:::challenge Test yourself
You've uploaded your history notes into a "History revision" Project. In a normal chat outside the Project, you ask "quiz me on my notes" and Claude doesn't know them. Why?

<details><summary>Show answer</summary>Project files and instructions are only added to the context of chats <strong>inside that Project</strong>. Start the chat from within the Project.</details>
:::

:::challenge Privacy check
What should and shouldn't go in your profile preferences?

<details><summary>Show answer</summary><strong>Should:</strong> your level, subjects, preferred language, how you like answers. <strong>Shouldn't:</strong> passwords, home address, phone number, ID numbers, other people's private information. Preferences are added to every chat.</details>
:::

## Key terms

- **Profile preferences**: lasting information about you added to every chat.
- **Project**: a workspace with its own instructions, files, chats and memory.
- **Project knowledge**: files Claude can read in every chat of a Project.
- **Memory**: facts Claude saves from your chats to use later; viewable and editable.
- **Style**: a setting for how Claude writes.

???refs
- [Anthropic Academy: Claude 101](https://anthropic.skilljar.com/) — Anthropic's free course on Claude's everyday features, including Projects and memory.
- [Claude Help Center](https://support.claude.com/) — current step-by-step guides for Projects, memory, preferences and styles.
- [Anthropic Privacy Center](https://privacy.anthropic.com/) — how memory and chat data are stored and controlled.
???

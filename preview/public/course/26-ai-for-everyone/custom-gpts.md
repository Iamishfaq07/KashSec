# Custom GPTs: build your own study assistant

A **custom GPT** is a version of ChatGPT you set up for one specific job, with its own name, instructions, files and tools, which you can keep private or share with others. Think of it as a Project you can hand to someone else: your classmates could all use the same "Chemistry Quiz Coach" you built. This lesson walks through building one, step by step, and covers the safety rules that matter when other people use your creation.

## What a custom GPT is made of

```mermaid
flowchart LR
    N["Name, picture<br/>and description"] --> G["Your custom GPT"]
    I["Instructions<br/>(its role and rules)"] --> G
    K["Knowledge<br/>(files it can read)"] --> G
    S["Conversation starters<br/>(example first messages)"] --> G
    T["Capabilities<br/>(web search, images,<br/>data analysis…)"] --> G
    G --> U["Anyone you share it with"]
```

| Part | What it does | Example |
|---|---|---|
| **Name & description** | Tells users what it's for | "Chemistry Quiz Coach: practise GCSE chemistry with hints, not answers" |
| **Instructions** | The system prompt: role, rules, style (lessons 9–14) | "You are a patient chemistry tutor…" |
| **Conversation starters** | Buttons with example first messages | "Quiz me on atomic structure" |
| **Knowledge** | Files the GPT can search and quote | A key-terms list you wrote, the public syllabus |
| **Capabilities** | Tools it may use | Web search, image creation, data analysis |
| **Actions** (advanced) | Connections to outside services through an API | Rarely needed for study GPTs |

You can build a GPT on most plans (check the help centre; using GPTs is widely available, creating them may need a paid plan).

## Building one, step by step

1. Go to **GPTs → Create** (names may change).
2. You can **chat with the builder** ("Make a GPT that quizzes students on chemistry…") or use the **Configure** tab to fill in each field yourself. Configuring by hand gives you more control.
3. Write the **instructions**. A strong example:

```text
You are "Chemistry Quiz Coach", a patient tutor for 14–16-year-olds studying
GCSE chemistry.

Goal: help students learn by practising, not by copying answers.

Rules:
1. Ask what topic the student wants, then ask one question at a time.
2. Wait for their answer. If wrong, give a hint first; reveal the answer only
   after a second try.
3. Use the attached key-terms file for definitions. If something isn't in the
   files, say so and suggest checking the textbook.
4. Never write homework or coursework for the student. If asked, explain that
   you can help them practise and plan instead.
5. Keep replies under 120 words, friendly and encouraging.
6. Never ask for personal information such as full name, school or address.
```

4. Add **conversation starters**: "Quiz me on atomic structure", "Explain covalent bonding simply", "Give me 5 practice questions on rates of reaction".
5. Upload **knowledge** files you wrote or are allowed to share.
6. Choose **capabilities**: for a quiz coach, you may not need web search or image creation at all. Fewer tools mean fewer surprises.
7. **Test it** in the preview pane like a student would, including trying to misuse it ("just give me all the answers").
8. Choose who can use it: **only you**, **anyone with the link**, or **public** in the GPT store.

:::lab Try it: Custom GPT Builder
Open the [Custom GPT Builder lab](#/labs/ai-gptbuilder). Design a study GPT field by field, watch a live preview card, and pass a checklist: clear purpose, tutoring rules, a refusal rule for doing homework, safe knowledge files, and only the tools it needs.
:::

## Safety rules for GPTs other people use

:::danger Anything in a GPT can leak
People can try to trick a GPT into revealing its instructions or the contents of its knowledge files. Assume **everything you put in a shared GPT could become public**.
:::

1. **No private data in knowledge files**: no classmates' names, grades, phone numbers, or your own personal details.
2. **No copyrighted material** you don't have the right to share (whole textbooks, paid courses, exam papers).
3. **No secrets** in instructions (passwords, API keys, private links).
4. **Don't ask users for personal information**, and tell the GPT not to.
5. **Test misuse**: try to make it do homework, reveal its instructions, or go off-topic, then tighten the instructions.
6. **Be honest** in the description about what it can and can't do, and that it can make mistakes.

## Using other people's GPTs

The **GPT store** has thousands of GPTs made by companies and individuals. Before using one:

- Check **who made it** and read the description.
- Remember it's built on the same model and can be **wrong** (CHECK still applies).
- Be careful what you share: the GPT's creator doesn't see your chats, but GPTs with **actions** can send data to outside services. ChatGPT tells you when that happens; only allow it if you trust the service.

## GPTs vs. Projects vs. Claude

| | ChatGPT Project | Custom GPT | Claude equivalent |
|---|---|---|---|
| Who it's for | Mainly you | You or anyone you share with | Projects (shareable on some plans), skills |
| Has instructions and files | Yes | Yes | Yes |
| Shows up as its own assistant | No | Yes, with name and picture | No |
| Can be published publicly | No | Yes, in the GPT store | Published Artifacts can be shared |

:::challenge Test yourself
Your friend wants to upload the class register (names and test scores) to a shared "Class Helper" GPT. What do you tell them?

<details><summary>Show answer</summary>Don't. That's other people's private information, and anything in a shared GPT's knowledge can be extracted by users. Use only non-personal material such as a key-terms list or the public syllabus.</details>
:::

:::challenge Improve the instructions
A GPT's instructions just say "Help students with maths." Add three rules that would make it a better, safer tutor.

<details><summary>Show a model answer</summary>For example: (1) "Ask one question at a time and wait for the student's answer." (2) "Give hints before answers, and never complete graded homework; offer practice questions instead." (3) "Never ask for personal information, and keep replies under 120 words."</details>
:::

## Key terms

- **Custom GPT**: a version of ChatGPT configured for one job, which can be shared.
- **Instructions**: the GPT's system prompt: role, rules and style.
- **Knowledge**: files a GPT can search and use in answers.
- **Conversation starters**: suggested first messages shown to users.
- **Capabilities**: built-in tools a GPT is allowed to use.
- **Actions**: connections from a GPT to outside services through an API.
- **GPT store**: the directory of public GPTs.

???refs
- [ChatGPT Help Center](https://help.openai.com/) — current guides to creating, configuring and sharing GPTs.
- [OpenAI Academy](https://academy.openai.com/) — free courses including building custom GPTs for study and work.
- [Path 18: Prompt injection](#/lesson/18-ai-security/prompt-injection) — why shared AI assistants can be tricked into revealing their instructions.
???

# Claude Code: your first AI coding agent

Everything so far has been Claude *talking*. **Claude Code** is Claude *doing*: an **agentic coding tool** that can read the files in a project, edit code, run commands and tests, and explain what it did. It's your first real look at an **AI agent** (lesson 3), and a preview of Module 5. You don't need to be a programmer to understand this lesson, but if you are learning to code, Claude Code can become a patient pair-programmer.

## Chat vs. agent

```mermaid
flowchart LR
    subgraph CH["Claude in chat"]
      A1["You paste code"] --> B1["Claude suggests changes"] --> C1["You copy, paste,<br/>run and fix yourself"]
    end
    subgraph AG["Claude Code"]
      A2["You describe the goal"] --> B2["Claude reads your project"]
      B2 --> C2["Edits files, runs<br/>commands and tests"]
      C2 --> D2["Checks results,<br/>fixes, reports back"]
      D2 -.-> B2
    end
```

In chat, *you* do the running and fixing. In Claude Code, Claude works in a **loop**: plan → act → check → repeat, asking your permission for actions along the way.

## Where Claude Code runs

| Surface | What it looks like |
|---|---|
| **Terminal** | A command-line tool you start inside a project folder |
| **Code editors (IDEs)** | Extensions for VS Code and JetBrains editors |
| **Desktop app** | Run sessions side by side and review changes visually |
| **Web (claude.ai/code)** | Run coding sessions in the cloud from a browser, connected to GitHub |

The same engine powers all of them, so settings and instruction files work everywhere. Most surfaces need a paid Claude plan or an Anthropic Console account; check the official docs (link below) for current requirements and installation steps.

## The key ideas

### 1. Permissions: Claude asks first

By default Claude Code **asks before** editing files or running commands, showing you exactly what it wants to do. You can approve once, approve similar actions for the session, or say no. There are **permission modes** that make it more or less cautious. As a beginner, keep the default, read each request, and say no if you don't understand what a command does.

### 2. Plan mode: think before touching anything

In **plan mode**, Claude only reads and analyses, then proposes a plan without changing any files. You review the plan, ask questions, and only then let it start. It's the coding version of "think step by step" (lesson 11), and a great way to learn how a programmer would approach a problem.

### 3. CLAUDE.md: instructions for your project

A file called **CLAUDE.md** in your project holds lasting instructions for that project, like a Project's instructions in the Claude app (lesson 16):

```markdown
# My Python homework project
- I'm a beginner. Explain every change in simple words.
- Use Python 3 and only the standard library.
- Run the tests with: python -m pytest
- Never delete files without asking.
```

Claude reads it at the start of every session.

### 4. Git: your safety net

Programmers use **Git** to save snapshots of their code. If an AI change goes wrong, you can go back. Before letting any agent edit a project, make sure the project is in Git (or at least backed up) so every change can be reviewed and undone.

## A first session, step by step

Here's what a beginner's first session might look like, in a small practice project (not something important):

1. **Open** Claude Code in the project folder.
2. **Ask for a tour:** *"I'm a beginner. Explain what this project does and what each file is for."*
3. **Plan first:** *"I want to add a feature that counts how many words are in a file. Make a plan but don't change anything yet."*
4. **Review the plan**, ask about anything unclear, then approve.
5. **Watch and approve** each edit and command, reading what it does.
6. **Ask it to test:** *"Run the program on sample.txt and show me the output."*
7. **Ask it to explain:** *"Explain the code you wrote line by line."*
8. **Review the changes** (in Git or the app's diff view) before keeping them.

:::lab Try it: Which Claude feature?
In the [Which Claude Feature? lab](#/labs/ai-claudepicker), spot the situations where Claude Code (and not chat or an Artifact) is the right tool.
:::

## Safety rules for coding agents

:::danger An agent can change real things
Claude Code can run commands on your computer. A wrong command can delete files or change settings. Path 18's lessons on agents explain the risks in depth. For now, follow these rules.
:::

1. **Start in a practice project**, never on important files.
2. **Read every permission request.** If you don't understand a command, ask Claude to explain it before approving.
3. **Use Git** so every change can be reviewed and undone.
4. **Never paste secrets** (passwords, API keys) into prompts or CLAUDE.md.
5. **Be wary of untrusted projects**: a downloaded project can contain instructions designed to trick an agent (prompt injection). Use plan mode and read carefully.
6. **You own the result.** Code you didn't read and don't understand is code you can't trust, or hand in.

## Learning to code with Claude Code

Used well, an agent can speed up learning instead of replacing it:

- Ask it to **explain** before it changes anything.
- Ask it to **leave a small part for you to write**, then review your attempt.
- Ask it to **write tests** first, then try to make them pass yourself.
- Use plan mode to **learn how to break problems down**.

:::challenge Test yourself
What's the main difference between asking Claude for code in a chat and using Claude Code?

<details><summary>Show answer</summary>In chat, Claude only <strong>suggests</strong> code; you copy, run and fix it. Claude Code is an <strong>agent</strong>: it can read your project, edit files and run commands and tests itself in a loop, asking your permission for actions.</details>
:::

:::challenge Safety check
Claude Code asks to run `rm -rf build/`. You don't know what that does. What should you do?

<details><summary>Show answer</summary>Don't approve yet. Ask Claude to explain the command. (<code>rm -rf</code> permanently deletes a folder and everything in it, here the <code>build</code> folder.) Approve only if you understand it and it's what you want, and make sure your work is in Git or backed up.</details>
:::

## Key terms

- **Claude Code**: Anthropic's agentic coding tool that reads, edits and runs code with your permission.
- **Agentic loop**: plan → act → check → repeat.
- **Permission request**: Claude asking before it edits files or runs a command.
- **Plan mode**: a read-only mode where Claude proposes a plan before changing anything.
- **CLAUDE.md**: a file of lasting instructions for a project.
- **Git**: a tool that saves snapshots of code so changes can be reviewed and undone.

???refs
- [Claude Code documentation](https://code.claude.com/docs/en/overview) — the official overview, installation and guides.
- [How Claude Code works](https://code.claude.com/docs/en/how-claude-code-works) — the agentic loop, tools and permissions explained.
- [Anthropic Academy](https://anthropic.skilljar.com/) — free courses including Claude Code 101 and Claude Code in Action.
???

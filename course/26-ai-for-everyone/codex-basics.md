# Codex: OpenAI's coding agent

**Codex** is OpenAI's AI coding agent, the counterpart to Claude Code (lesson 19). It can read a code project, write and edit code, run commands and tests, and propose changes for you to review. Because you already learned the core ideas with Claude Code, this lesson focuses on how Codex works, how it compares, and the same safety habits.

## The same agentic loop

```mermaid
flowchart LR
    T["You describe a task"] --> R["Codex reads the project"] --> P["Plans changes"]
    P --> E["Edits files and<br/>runs commands/tests"] --> C["Checks the results"]
    C -->|"not done"| P
    C -->|"done"| D["Shows you the changes<br/>to review"]
```

This is exactly the loop from lesson 19. The skills you learn with one coding agent transfer to the other.

## Where Codex runs

Codex is available in several places (check OpenAI's developer docs for current details and plan requirements):

| Surface | What it's like |
|---|---|
| **Codex CLI** | A command-line agent that runs in your terminal, inside a project folder on your computer |
| **IDE extension** | Codex inside your code editor |
| **Codex in the cloud** | You give it a task from ChatGPT or the web; it works in a separate cloud sandbox with a copy of your code (for example from GitHub) and returns proposed changes |
| **Codex app** | A desktop app for managing several agent tasks |

The **cloud** style is worth understanding: you can hand Codex several tasks, carry on with other work, then come back and review each result, like assigning jobs to a teammate.

## Key ideas

### Sandboxes and approvals

Codex runs commands inside a **sandbox** (a restricted environment) and has **approval modes** that decide how much it can do without asking, for example only read and suggest, edit files but ask before running commands, or work more independently. As a beginner, use the **most cautious mode**, read what it wants to do, and approve step by step.

### AGENTS.md: instructions for your project

Codex reads a file called **AGENTS.md** in your project for lasting instructions, playing the same role as CLAUDE.md for Claude Code:

```markdown
# Project notes for coding agents
- This is a beginner Python project. Explain changes simply.
- Run tests with: python -m pytest
- Don't add new libraries without asking.
- Never touch the data/ folder.
```

### Review before you keep

Codex shows its changes as a **diff** (lines removed and added). Reviewing the diff before accepting it is the most important habit with any coding agent. In the cloud version, changes typically come back as a proposal you can turn into a **pull request** on GitHub for review.

## Codex vs. Claude Code

| | Claude Code | Codex |
|---|---|---|
| Made by | Anthropic | OpenAI |
| Instruction file | `CLAUDE.md` | `AGENTS.md` |
| Runs in | Terminal, IDEs, desktop, web | Terminal (CLI), IDEs, desktop app, cloud |
| Safety controls | Permission requests and modes, plan mode | Sandbox and approval modes |
| Core loop | Read → plan → edit/run → check | Same |

Both are powerful, both make mistakes, and both need a human reviewing their work. Many developers try both and keep the one that suits their project.

## A safe first task

Try this only in a **practice project** that's backed up in Git:

1. Start Codex in the project folder (or connect the practice repository in the cloud version).
2. *"Explain what this project does and how its files fit together, for a beginner."*
3. *"Suggest one small improvement. Don't change anything yet; describe your plan."*
4. Approve the plan, then review every proposed change in the diff.
5. *"Run the tests and explain the results."*
6. *"Explain each change you made line by line."*

## Safety rules (same as lesson 19)

:::danger Coding agents can change real things
- Use a **practice project** and **Git** so everything can be undone.
- Keep the **most cautious approval mode** until you understand what the agent does.
- **Read every command** before approving; ask the agent to explain anything unfamiliar.
- **Never put secrets** (API keys, passwords) in prompts or AGENTS.md.
- Be wary of **untrusted repositories**: files can contain instructions designed to trick agents (prompt injection).
- **You own the code**: don't submit or ship code you haven't read and understood.
:::

:::lab Try it: API Request Builder
Before calling OpenAI's API in the next lesson, revisit the [API Request Builder lab](#/labs/ai-apirequest) from Module 3. The next lesson's [API Compare lab](#/labs/ai-apicompare) shows the same request in both companies' formats.
:::

:::challenge Test yourself
What is AGENTS.md, and what's its Claude Code equivalent?

<details><summary>Show answer</summary><strong>AGENTS.md</strong> is a file of lasting project instructions that Codex reads (how to run tests, rules to follow). Claude Code's equivalent is <strong>CLAUDE.md</strong>.</details>
:::

:::challenge Review habit
Codex returns a change that "fixes" a bug by deleting the test that was failing. What should you do?

<details><summary>Show answer</summary>Reject it. Deleting a failing test hides the problem instead of fixing it. Ask Codex to fix the actual bug and keep the test, and always read the diff before accepting changes.</details>
:::

## Key terms

- **Codex**: OpenAI's AI coding agent.
- **Codex CLI**: the terminal version of Codex.
- **Sandbox**: a restricted environment where an agent's commands run.
- **Approval mode**: a setting for how much the agent can do without asking.
- **AGENTS.md**: a project file with instructions for coding agents.
- **Diff**: a view of exactly which lines were removed and added.
- **Pull request**: a proposed set of code changes for review before merging.

???refs
- [OpenAI developer docs](https://developers.openai.com/) — official documentation, including the Codex guides and installation steps.
- [OpenAI Academy](https://academy.openai.com/) — free courses, including building with AI.
- [Lesson 26.19: Claude Code](#/lesson/26-ai-for-everyone/claude-code-basics) — the same ideas with Anthropic's agent.
???

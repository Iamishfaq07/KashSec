# MCP: the universal plug for AI tools

Imagine if every phone needed a different charger for every brand of socket. That's what connecting AI apps to tools used to be like: every app needed custom code for every service. The **Model Context Protocol (MCP)** fixes this with one standard plug. Anthropic created MCP and released it as an open standard in 2024, and it's now supported widely across AI apps, including Claude, ChatGPT and many coding tools. You already met it behind Claude's connectors (lesson 18).

## The problem MCP solves

```mermaid
flowchart LR
    subgraph B["Without MCP"]
      A1["AI app 1"] --- T1["Drive"]
      A1 --- T2["GitHub"]
      A2["AI app 2"] --- T1
      A2 --- T2
      A3["AI app 3"] --- T1
      A3 --- T2
    end
    subgraph W["With MCP"]
      X1["AI app 1"] --- M(("MCP"))
      X2["AI app 2"] --- M
      X3["AI app 3"] --- M
      M --- Y1["Drive server"]
      M --- Y2["GitHub server"]
    end
```

Without a standard, every app builds its own connection to every service. With MCP, a service builds **one MCP server**, and any app that speaks MCP can use it, a bit like USB for AI tools.

## The three roles

| Role | What it is | Example |
|---|---|---|
| **Host** | The AI app you use | Claude desktop app, ChatGPT, Claude Code, an IDE |
| **Client** | The part of the host that talks to one server | Created automatically by the host |
| **Server** | A small program that offers tools and data to AI apps | A GitHub server, a calendar server, your own study server |

Servers can run **locally** on your computer (for example reading files in a folder) or **remotely** over the internet (for example a company's official server for its service).

## What a server can offer

| Feature | What it is | Example |
|---|---|---|
| **Tools** | Actions the model can call (lesson 28) | `create_issue`, `search_files`, `add_event` |
| **Resources** | Data the app can read into context | A file, a database record, a document |
| **Prompts** | Ready-made prompt templates | "Summarise this pull request" |

## A tiny MCP server

Here's a complete, tiny server written with the official MCP Python SDK. It gives any MCP app a study tool:

```python
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("study-helper")

GLOSSARY = {
    "osmosis": "Movement of water across a membrane from dilute to concentrated solution.",
    "enzyme": "A protein that speeds up chemical reactions in living things.",
}

@mcp.tool()
def lookup_definition(term: str) -> str:
    """Look up a science term in the student's glossary. Returns the definition or 'not found'."""
    return GLOSSARY.get(term.lower(), "not found")

if __name__ == "__main__":
    mcp.run()
```

Notice how little there is:

- `FastMCP("study-helper")` creates the server.
- `@mcp.tool()` turns an ordinary Python function into a tool. The function's name, type hints and docstring become the tool's name, input schema and description automatically.
- `mcp.run()` starts it so an MCP host can connect.

You'd then add the server in a host's settings (for example Claude Desktop's or Claude Code's MCP configuration), and the AI can call `lookup_definition` like any other tool. The official MCP site has step-by-step guides for connecting servers.

:::lab Try it: Tool Designer
The tool in this server is the same kind of definition you build in the [Tool Designer lab](#/labs/ai-tooldesign): a name, a clear description and typed inputs. MCP is just a standard way to offer it to every app.
:::

## Using MCP servers safely

MCP servers are powerful because they give AI real access to your files, accounts and apps. Treat installing one like installing software:

:::danger An MCP server can see and do whatever you allow
- **Only install servers from sources you trust**: the official server from the company that runs the service, or well-known open-source projects.
- **Give the least access needed**: a read-only server, or one limited to a single folder, rather than your whole drive.
- **Check what each tool does** before allowing it, and keep approval prompts on for actions that change things.
- **Watch for prompt injection**: content a server returns (an email, a web page, an issue comment) can contain instructions aimed at the AI (Path 18).
- **Keep secrets out of prompts.** If a server needs an API key, configure it in the server's settings as documented, not in a chat message.
:::

## MCP and skills

You met **skills** in lesson 18. They work well together: MCP connects the AI to **tools and data**; a skill teaches it **how to do a task your way**, often using those tools. For example, an MCP server for your school's learning platform plus a "weekly revision plan" skill.

:::challenge Test yourself
In MCP, what's the difference between a host and a server?

<details><summary>Show answer</summary>The <strong>host</strong> is the AI app you use (such as Claude Desktop or ChatGPT). A <strong>server</strong> is a separate program that offers tools, resources and prompts to any MCP host, such as a GitHub or calendar server.</details>
:::

:::challenge Safety check
A random website offers an MCP server that "supercharges your AI with full access to your computer". What do you do?

<details><summary>Show answer</summary>Don't install it. Use servers only from trusted sources, and never grant full computer access for convenience. Prefer official servers with the narrowest access the task needs.</details>
:::

## Key terms

- **MCP (Model Context Protocol)**: an open standard for connecting AI apps to tools and data.
- **MCP host**: the AI application that connects to servers.
- **MCP server**: a program that offers tools, resources and prompts to AI apps.
- **Resource**: data an MCP server lets the AI read.
- **Local vs. remote server**: running on your computer vs. over the internet.

???refs
- [Model Context Protocol](https://modelcontextprotocol.io/) — the official site with specifications, guides and a list of servers.
- [MCP Python SDK](https://github.com/modelcontextprotocol/python-sdk) — the official Python library used in this lesson's example.
- [Path 18: MCP & AI Tool Authorization](#/lesson/18-ai-security/mcp-tool-authorization) — the security side of MCP in depth.
???

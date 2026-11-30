# Using AI safely: privacy, honesty and good habits

AI assistants are friendly and easy to talk to, which makes it easy to forget that you are typing into a service run by a company. This lesson covers the three safety areas every AI user needs: **protecting private information**, **using AI honestly** at school and work, and **spotting AI used against you** in scams.

## Where your words go

When you send a message to an AI chatbot, it travels over the internet to the company's computers, where the model reads it and writes a reply.

```mermaid
flowchart LR
    Y["You type a message"] --> I["Internet<br/>(encrypted)"] --> S["Company's servers"]
    S --> M["AI model writes a reply"]
    S --> L["Chat history saved<br/>(how long depends on<br/>settings and plan)"]
    L -.->|"depending on your settings"| T["May help train<br/>future models"]
    L -.->|"in rare cases"| R["Human review<br/>(e.g. safety reports)"]
```

What happens to your chat afterwards depends on the company, your account type, and **your settings**. Most assistants:

- **Save your chat history** so you can come back to it.
- **May use chats to improve future models**, unless you turn that off (or the plan, such as many business or education plans, does not allow it).
- **May have staff review some conversations**, for example when a chat is reported or flagged for safety.

Claude and ChatGPT both have privacy settings where you can control whether your chats help train models, delete history, and use temporary or incognito-style chats that are not kept in your history. You will find the exact switches in the Claude and ChatGPT modules. Because these settings change over time, always check the current privacy page of the app you use.

## The "never paste" list

A simple rule: **do not type anything into an AI that you would not be comfortable posting on a noticeboard at school or work**, unless you have checked the settings and your organisation allows it.

| Never paste | Why |
|---|---|
| **Passwords, PINs, recovery codes, API keys** | Anyone who sees them can log in as you |
| **Bank card numbers, ID numbers, passport details** | Identity theft and fraud |
| **Other people's private information** (a friend's address, a classmate's grades, a patient's details) | It is not yours to share, and may break the law |
| **Company or school confidential documents** | May break rules or contracts, even if the AI seems private |
| **Exam papers or test answers you are not allowed to share** | Academic misconduct |
| **Private photos** of yourself or others | Hard to take back once uploaded |

:::tip Remove the private bits, keep the question
You can usually get the same help without the private details. Instead of pasting a real email with names, addresses and account numbers, replace them: "Write a reply to [CUSTOMER] about order [NUMBER]." The AI does not need the real values to help you.
:::

:::lab Try it: Safe to Share?
Open the [Safe to Share? lab](#/labs/ai-safeshare). You see twelve things a student or worker might paste into an AI. Sort each into "safe", "remove details first" or "never share", then see the reasons.
:::

## Using AI honestly

AI can be a brilliant tutor or a shortcut that robs you of learning. The tool is the same; how you use it decides which.

| Helps you learn | Undermines your learning (and may be cheating) |
|---|---|
| "Explain photosynthesis like I'm 12, then quiz me." | "Write my biology essay on photosynthesis." |
| "Here is my essay. What are its three weakest points?" | Submitting AI-written text as your own work |
| "Give me a practice problem like this one, without the answer." | Pasting homework questions and copying the answers |
| "Check my code and explain the bug, but don't fix it." | Handing in code you do not understand |

Rules differ between schools, teachers, courses and workplaces. Some allow AI for brainstorming but not writing; some ban it for certain tasks; some require you to say how you used it. **Always check the rules first, and when AI helped you, say so** if you are asked to.

AI-written work also carries a practical risk: if you cannot explain what "you" wrote, a teacher or interviewer will notice quickly.

## AI used against you: scams and fakes

The same technology that helps you can be used by scammers:

- **Voice cloning.** A few seconds of someone's voice from a video can be enough to fake a phone call. A classic scam: a call that sounds like a family member in trouble, urgently asking for money.
- **Deepfake video and images.** Fake videos of celebrities promoting "investments", or fake images used for bullying or blackmail.
- **Perfect phishing emails.** Scam messages used to have obvious spelling mistakes. AI writes polished, personalised ones.
- **Fake chatbots and apps.** Lookalike "AI" apps or websites that steal logins or install malware.

```mermaid
flowchart TD
    A["Urgent message, call or video<br/>asking for money, codes or secrets"] --> B{"Can you verify it<br/>a DIFFERENT way?"}
    B -->|"Call back on a number<br/>you already have"| C["Real? Proceed carefully"]
    B -->|"Can't verify"| D["Stop. Don't pay,<br/>don't share codes"]
```

Your defences:

1. **Slow down.** Urgency ("act now!") is the scammer's main tool.
2. **Verify through another channel.** Hang up and call the person back on a number you already know. Families can agree on a secret word for emergencies.
3. **Never share one-time codes** with anyone, whatever voice is asking.
4. **Download AI apps only from official sources**: the company's real website or the official app store listing.

:::warn Your own photos and voice
Think before posting lots of clear voice recordings or face photos publicly. They are the raw material for clones and deepfakes. If someone creates a fake of you, report it to the platform, keep evidence, and tell a trusted adult or your organisation.
:::

:::lab Try it: Spot the AI Scam
In the [Spot the AI Scam lab](#/labs/ai-scamspot), judge eight calls, videos, emails and messages: which are AI-powered scams, and what gives them away?
:::

## Healthy habits

- **You are the decision-maker.** AI suggests; you decide and you are responsible.
- **Keep thinking for yourself.** Try a problem first, then use AI to check or explain.
- **Watch for over-trust.** If you notice you stopped checking answers, go back to the CHECK routine from lesson 6.
- **Take breaks from chatbots** for personal or emotional topics, and talk to real people you trust. AI can be supportive, but it is not a replacement for friends, family, teachers or professional help.

:::challenge Test yourself
You want help writing a complaint email to your landlord. The draft includes your full name, address, phone number and bank details. What do you do?

<details><summary>Show answer</summary>Replace the private parts with placeholders such as [MY NAME], [ADDRESS] and remove the bank details entirely, then ask the AI to improve the email. Put the real details back yourself before sending.</details>
:::

:::challenge Scam check
You get a voice message that sounds exactly like your cousin, saying they lost their phone and need you to send a payment code urgently. What should you do?

<details><summary>Show answer</summary>Do not send anything. Contact your cousin (or their family) using a number you already have, not the one that messaged you. Voices can be cloned, and urgency plus a request for codes or money is a classic scam pattern.</details>
:::

## Key terms

- **Training on user data**: when a company uses chats to improve future models; usually controlled in settings.
- **Temporary chat**: a chat mode that is not saved to your history.
- **Placeholder**: a stand-in like [NAME] that replaces private details.
- **Academic integrity**: using sources and tools honestly and within the rules.
- **Deepfake**: AI-generated fake video, image or audio of a real person.
- **Voice cloning**: using AI to imitate a specific person's voice.

???refs
- [AI Fluency for Students (Anthropic Academy)](https://anthropic.skilljar.com/ai-fluency-for-students) — using AI for learning honestly and responsibly. Take the foundations course first.
- [Anthropic Privacy Center](https://privacy.anthropic.com/) — how Anthropic handles data from Claude chats, and your choices.
- [OpenAI Data Controls FAQ](https://help.openai.com/en/articles/7730893-data-controls-faq) — how to turn off model training on your ChatGPT chats, use temporary chats and export or delete data.
???

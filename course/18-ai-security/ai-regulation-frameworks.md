# AI Regulation & Frameworks: EU AI Act, NIST AI RMF & ISO 42001

Security teams are increasingly asked questions that are part technical, part legal: "Is our chatbot high-risk under the EU AI Act?", "Do we need ISO 42001?", "What does NIST say about generative AI?". You do not need to be a lawyer to answer the first round of these well. You need a map of the main frameworks, what each one is for, and how they connect to the controls you already know.

**You will learn:** the difference between laws, risk frameworks and certifiable standards; how the EU AI Act classifies AI systems; what the NIST AI Risk Management Framework and its generative AI profile ask for; what ISO/IEC 42001 certifies; and how to turn all of this into practical security work. Allow about 30 minutes. Read [LLM Governance & Compliance](#/lesson/18-ai-security/llm-governance) first for the general governance picture.

:::warning This is orientation, not legal advice
Deadlines and details change, and how a law applies depends on your organisation and use case. Use this lesson to ask the right questions, then confirm with your legal and compliance teams and the official texts.
:::

## Three kinds of document

| Kind | What it is | Example | Who must follow it |
|---|---|---|---|
| **Law** | Binding rules with penalties | EU AI Act | Organisations in its scope |
| **Risk framework** | Voluntary guidance for managing risk | NIST AI RMF | Anyone who chooses to; often expected by customers and regulators |
| **Management system standard** | Requirements an organisation can be certified against | ISO/IEC 42001 | Organisations that want certification |

They fit together: the law says *what outcomes are required*, the framework helps you *work out how*, and the standard lets you *prove you run a managed process*.

## The EU AI Act

The EU AI Act is the first broad AI law. It entered into force on 1 August 2024 and applies in stages. It covers organisations that place AI systems on the EU market or use them in the EU, including many based outside Europe.

It sorts AI by **risk**:

| Category | Examples | What applies |
|---|---|---|
| **Unacceptable risk** (prohibited) | Social scoring by public authorities, manipulative techniques that cause harm, some uses of real-time remote biometric identification in public | Banned. These prohibitions have applied since February 2025 |
| **High risk** | AI used in hiring, credit scoring, education, critical infrastructure, law enforcement, and safety components of regulated products | Risk management, data governance, logging, human oversight, accuracy, robustness and **cybersecurity** requirements, plus documentation and conformity assessment |
| **Limited risk** (transparency) | Chatbots, AI-generated content such as deepfakes | Users must be told they are dealing with AI, and synthetic content must be marked |
| **Minimal risk** | Spam filters, AI in video games | No new obligations |

There are separate obligations for providers of **general-purpose AI models** (the large models others build on), which began applying in August 2025, with extra duties for models considered to pose systemic risk, including adversarial testing and cybersecurity protection.

The main high-risk obligations were scheduled to apply from August 2026, but the European Commission proposed in late 2025 to delay some of them, so check the current official timeline before planning around a date.

**Why security teams care:** high-risk systems must be resilient against attempts to alter their use or outputs, and the Act names attacks such as data poisoning, model poisoning, adversarial examples and confidentiality attacks. Much of what this path teaches is how you meet that requirement in practice.

## NIST AI Risk Management Framework

The **NIST AI RMF 1.0** (January 2023) is a voluntary framework from the US National Institute of Standards and Technology. It describes trustworthy AI characteristics (valid and reliable, safe, secure and resilient, accountable and transparent, explainable, privacy-enhanced, fair) and organises the work into four functions:

| Function | What it means in practice |
|---|---|
| **Govern** | Policies, roles, accountability and culture for AI risk across the organisation |
| **Map** | Understand the context: what the system does, who it affects, what could go wrong |
| **Measure** | Test and track risks with appropriate methods and metrics |
| **Manage** | Prioritise and act on risks, monitor, and respond to incidents |

In July 2024 NIST published **NIST AI 600-1**, a **Generative AI Profile** of the framework. It lists risks that are new or worse with generative AI, including information security risks such as prompt injection and data poisoning, confabulation (confident false output), data privacy, and harmful content, with suggested actions for each.

NIST also publishes **AI 100-2**, a taxonomy of adversarial machine learning attacks, which gives shared names for evasion, poisoning, privacy and misuse attacks. It is useful vocabulary for threat models and findings.

## ISO/IEC 42001

**ISO/IEC 42001:2023** is an international standard for an **AI management system**. If you know ISO/IEC 27001 for information security, the structure will feel familiar: leadership commitment, risk assessment, policies, controls, internal audit and continual improvement, with an annex of AI-specific controls covering topics such as impact assessment, data quality, and the AI system life cycle.

Organisations can be **certified** against it by an accredited auditor. Customers increasingly ask AI vendors for it, much as they ask SaaS vendors for ISO 27001 or SOC 2. It does not certify that a particular model is safe; it certifies that the organisation manages AI risk systematically.

## Other references you will meet

- **OWASP Top 10 for LLM Applications** and **OWASP Top 10 for Agentic Applications** — community lists of the most important technical risks, widely used in security reviews.
- **MITRE ATLAS** — a knowledge base of adversary tactics and techniques against AI systems, in the style of ATT&CK.
- **National guidance** — for example joint guidelines for secure AI system development published by the UK's NCSC, the US CISA and partner agencies.

## Turning frameworks into security work

You can serve most of these frameworks with the same core activities:

| Activity | EU AI Act (high risk) | NIST AI RMF | ISO/IEC 42001 |
|---|---|---|---|
| AI system inventory with owners | Needed to know what is in scope | Govern, Map | Required |
| Threat model per AI system | Cybersecurity and robustness | Map | Risk assessment |
| Security testing and red teaming | Robustness, adversarial testing for systemic-risk models | Measure | Controls verification |
| Logging of inputs, outputs and decisions | Record-keeping requirement | Measure, Manage | Operational controls |
| Human oversight and approval for consequential actions | Human oversight requirement | Manage | Controls |
| AI incident response | Serious incident reporting | Manage | Incident management |

Start with an **inventory**. Most organisations cannot say how many AI systems they run, which models they use, or what data those systems touch. Everything else depends on that list.

:::challenge Test yourself
<details><summary>A company uses an AI system to rank job applicants in the EU. Which EU AI Act category is it likely in, and name two requirements that follow.</summary>High risk (employment and hiring is a listed area). Requirements include risk management, data governance, logging, human oversight, accuracy, robustness and cybersecurity, and technical documentation.</details>
<details><summary>A customer asks whether your AI product is "ISO 42001 certified". What would certification actually show?</summary>That your organisation runs an audited AI management system: governance, risk assessment, controls and improvement. It does not prove a specific model is safe or secure.</details>
:::

## Key terms

- **EU AI Act** — the European Union's law regulating AI systems by risk category, with prohibitions, high-risk requirements and transparency duties
- **High-risk AI system** — under the EU AI Act, AI used in sensitive areas such as hiring, credit or critical infrastructure, subject to strict requirements
- **General-purpose AI model** — a model trained for broad use that others build applications on, with its own obligations under the EU AI Act
- **NIST AI RMF** — NIST's voluntary AI Risk Management Framework, organised into Govern, Map, Measure and Manage
- **ISO/IEC 42001** — the international standard for an AI management system, which organisations can be certified against

## Recap

Laws such as the EU AI Act set required outcomes by risk level; frameworks such as the NIST AI RMF and its Generative AI Profile guide how to manage risk; standards such as ISO/IEC 42001 let organisations certify their management system. For security teams the work overlaps heavily: inventory AI systems, threat model them, test them, log decisions, keep humans in control of consequential actions, and prepare for incidents. Always confirm current dates and scope against the official sources.

???refs
- [EU AI Act, official text (Regulation (EU) 2024/1689)](https://eur-lex.europa.eu/eli/reg/2024/1689/oj) — the law itself on EUR-Lex
- [European Commission: AI Act overview](https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai) — the official summary and current timeline
- [NIST AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework) — the framework, playbook and profiles
- [NIST AI 600-1: Generative AI Profile](https://doi.org/10.6028/NIST.AI.600-1) — generative AI risks and suggested actions
- [ISO/IEC 42001:2023](https://www.iso.org/standard/42001) — the AI management system standard
- [Guidelines for secure AI system development](https://www.ncsc.gov.uk/collection/guidelines-secure-ai-system-development) — joint guidance from the NCSC, CISA and partners
???

**Next up →** [Hands-on: AI CTF challenges](#/lesson/19-ctf-challenges/ai-markdown-exfil)

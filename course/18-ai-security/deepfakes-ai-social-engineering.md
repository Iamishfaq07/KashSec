# Deepfakes & AI-Powered Social Engineering

Social engineering has always been about trust: a convincing email, a familiar voice, a face on a call. Generative AI makes all three cheap. A few seconds of recorded speech can be enough to clone a voice. A public video can become a live face on a call. A model can write a fluent, personalised phishing email in any language in seconds. The defence is not to spot every fake. It is to build processes that don't depend on spotting them.

**You will learn:** how attackers use voice cloning, deepfake video and AI-written phishing, what real incidents looked like, why detection alone fails, and the verification and payment controls that stop these attacks. Allow about 25 minutes. Read [the social engineering lesson](#/lesson/10-fundamentals/social-engineering-lab) first if you are new to the topic.

## What changed

| Before generative AI | Now |
|---|---|
| Phishing often had odd grammar and generic greetings | Fluent, well-written emails in the target's language, mentioning their real projects |
| Impersonating a voice needed a skilled mimic | Voice cloning from short public audio clips, usable live on a phone call |
| Fake video was expensive and obvious | Real-time face swapping on video calls with consumer hardware |
| Research on a target took hours | Models summarise a person's public profiles in seconds |

The *tactics* are the same as always: authority, urgency, secrecy and a plausible request. What AI changed is the cost and the realism.

## Real incidents

**The deepfake video conference (2024).** An employee in the Hong Kong office of the engineering firm Arup joined a video call with people who looked and sounded like the company's UK-based chief financial officer and other colleagues. They were deepfakes. Following instructions on the call, the employee made a series of transfers totalling about HK$200 million (roughly US$25 million). The employee had initially been suspicious of the email invitation; the realistic video call overcame that doubt.

**The cloned CEO voice (2019).** One of the first widely reported cases: the head of a UK energy company received a call from what sounded like the chief executive of its German parent company, with the right accent and manner, asking for an urgent payment to a supplier. About €220,000 was transferred before the fraud was noticed.

**Impersonating officials (2025).** The FBI warned that criminals were sending text and AI-generated voice messages impersonating senior US government officials to build trust with targets, then moving them to other platforms to steal account access.

Common threads: an authority figure, urgency, a request that skipped normal process, and a channel (voice or video) that people instinctively trust more than email.

## Why "spot the fake" is not a strategy

Detection tools and human tips ("look for odd blinking", "listen for robotic tone") help occasionally, but they have serious limits:

- Quality improves quickly, so yesterday's tells disappear.
- Phone audio is compressed and noisy, which hides artefacts.
- Detection tools give probabilities and false positives, and attackers test against them.
- People under time pressure from their "boss" do not run forensic checks.

Treat detection as a bonus. Build controls that work even when the fake is perfect.

:::tip The question to train
Not "is this really my CFO?" but "would this request be valid if it really were my CFO?". If a genuine executive's request would still have to go through verification and dual approval, a fake one will hit the same wall.
:::

## Controls that work

**Out-of-band verification.** Confirm any unusual request through a different channel that *you* initiate, using contact details you already have: call back the number in the company directory, not the number in the message; message the person on the internal chat system. Never verify using details the requester provides.

**Payment process controls.** Changes to supplier bank details and large or urgent transfers need two-person approval and a verification call-back. No exception for seniority or urgency. Write the policy so that refusing a "CEO" who skips the process is clearly the right answer, and senior leaders say so publicly.

**Shared secrets for high-risk teams.** Some families and teams agree a code word or challenge question for emergencies. It is low-tech and hard to clone.

**Reduce public raw material.** Executives' long public speeches and videos are useful training material for cloning. You cannot remove all of it, but you can avoid publishing unnecessary recordings and voicemail greetings in the executive's own voice.

**Train with realistic scenarios.** Include voice and video pretexts in awareness training, not just emails. Run tabletop exercises for finance and helpdesk staff: "the CEO calls and asks for X".

**Harden the helpdesk.** Attackers use cloned voices to get password resets and MFA re-enrolment. Require verification that a voice cannot provide, such as a manager approval in the ticketing system or an in-person check for privileged accounts.

**Content provenance, where available.** Standards such as C2PA attach signed "content credentials" to media, recording how it was made. Their absence proves nothing, but their presence on official media helps audiences check authenticity.

## AI-written phishing

Language models remove the grammar mistakes that awareness training used to rely on, and let attackers personalise messages at scale. Adjust training accordingly: teach people to judge the **request** (unexpected attachment, login link, payment, secrecy, urgency) rather than the writing quality. Technical controls such as phishing-resistant MFA (passkeys, security keys) matter more than ever, because they keep working even when someone does click.

:::challenge Test yourself
<details><summary>A "CEO" joins a video call, looks and sounds right, and asks you to urgently pay a new supplier, saying not to tell anyone yet. Which three warning signs are present, and what should you do?</summary>Authority, urgency and secrecy, plus a request that bypasses normal payment process. End the call politely, verify through a channel you initiate (directory phone number, internal chat), and follow the dual-approval payment process regardless of who asked.</details>
<details><summary>Why are passkeys a defence against AI-written phishing even though they do nothing about the email itself?</summary>Passkeys are bound to the real website and cannot be typed into a fake login page, so a convincing phishing email cannot capture a reusable credential even if the person clicks.</details>
:::

## Key terms

- **Deepfake** — synthetic audio, image or video made with AI to convincingly show a real person saying or doing something they did not
- **Voice cloning** — using AI to generate speech in a specific person's voice from samples of their real speech
- **Out-of-band verification** — confirming a request through a separate channel that you initiate, using contact details you already trust
- **Content credentials** — signed metadata, such as C2PA, recording the origin and edit history of a piece of media

## Recap

Generative AI makes impersonation cheap and realistic, from fluent phishing to cloned voices and live deepfake video calls. Detection will always lag, so rely on process: verify unusual requests out of band, require dual approval for payments and account changes, harden the helpdesk, train with voice and video scenarios, and use phishing-resistant MFA.

???refs
- [FBI IC3: Senior US officials impersonated in malicious messaging campaign (May 2025)](https://www.ic3.gov/PSA/2025/PSA250515) — the public service announcement on AI voice impersonation
- [CISA: Contextualizing Deepfake Threats to Organizations](https://www.cisa.gov/resources-tools/resources/contextualizing-deepfake-threats-organizations) — joint NSA, FBI and CISA guidance
- [C2PA](https://c2pa.org/) — the open standard for content provenance and content credentials
- [NCSC: Phishing attacks, defending your organisation](https://www.ncsc.gov.uk/guidance/phishing) — layered defences that still apply to AI-written phishing
???

**Next up →** [LLMs in the SOC: Using AI for Defence](#/lesson/18-ai-security/llms-for-defenders)

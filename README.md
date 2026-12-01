# 🛡️ KashSec Academy

**A free cybersecurity course, from absolute zero to job-ready.**

27 learning paths · 547 sub-lessons · 67 interactive labs · 34 browser tools · always free

[![Live Site](https://img.shields.io/badge/live-kashsec.com-EFA43A?style=for-the-badge)](https://kashsec.com/)

## ✨ What you get

- **Structured paths** — from computer basics to cloud, AppSec, malware analysis and AI security, each with a roadmap, quiz and certification guidance.
- **Learn AI from zero** — *AI for Everyone*: how AI works, prompting, Claude, ChatGPT and building safe AI agents, with hands-on labs.
- **Hands-on practice** — browser labs, CTF challenges with flags, expert casework, daily and weekly challenges, and timed mock exams.
- **Track your progress** — streaks, achievements, notes, flashcards, a study planner and a certificate. Saved in your browser; optional cloud sync.
- **Works offline** — install it as an app and save paths for offline study.

## 🗺️ The 27 paths

`00` Computer Basics & Security Mindset · `01` Introduction · `02` Networking · `03` Linux & Operating Systems · `04` Programming & Python · `05` How the Web Works · `06` Cryptography Fundamentals · `07` Windows Security Basics · `08` Cloud Computing Basics · `09` Digital Privacy & Personal Security · `10` Cybersecurity Fundamentals · `11` Web Security & Hacking · `12` Network Security · `13` Mobile App Security · `14` Ethical Hacking · `15` Bug Bounty · `16` Advanced Topics · `17` Malware & Reverse Engineering · `18` AI & AI Security · `19` CTF Challenges · `20` Career Prep · `21` API Security · `22` DevSecOps & AppSec Program · `23` GRC & Compliance · `24` Zero Trust Architecture · `25` OT/ICS & Critical Infrastructure Security · `26` AI for Everyone: Claude, ChatGPT & Agents

New to security? **Start with Path 00.**

## 🚀 Run it locally

```bash
git clone https://github.com/iamishfaq07/KashSec.git
cd KashSec
npm ci
npm run build
python3 -m http.server 8000
```

Then open http://localhost:8000.

## ✍️ Contributing

Lessons are Markdown files in `course/<path>/`. To add one, create the file and add an entry to the `PATHS` array in `app.js`, then run `npm run build` and commit the generated files (CI checks they match). Run `npm test` before opening a PR.

Found a typo or a broken link? PRs are welcome.

## 👋 Contact

Built and maintained by **Ishfaq** — say hello on [LinkedIn](https://www.linkedin.com/in/iamishfaq07/).

---

<div align="center">

**Learn · Practise · Get hired.** Free forever.

</div>

/* ============================================================
   Resources hub: reputable learning material outside KashSec, grouped by
   what you would use it for. Chosen for being free or free to start where
   possible, widely used by people who hire in security, and stable enough
   that the link will still work next year. Checked November 2026.
   Each entry: [name, url, what it is, cost] where cost is free | freemium | paid.
   ============================================================ */
const RESOURCE_HUB = [
  {id:'learn', title:'Courses & learning platforms', ico:'book', blurb:'Structured courses to learn from, most free or free to start.', items:[
    ['TryHackMe','https://tryhackme.com/','Guided beginner-friendly rooms in the browser, from first steps to SOC and pentest paths.','freemium'],
    ['Hack The Box Academy','https://academy.hackthebox.com/','Structured modules and job-role paths from beginner to advanced, with cert exams at the end.','freemium'],
    ['PortSwigger Web Security Academy','https://portswigger.net/web-security','The best free web-hacking course: written lessons and hundreds of labs from the makers of Burp.','free'],
    ['CS50 Cybersecurity (Harvard)','https://cs50.harvard.edu/cybersecurity/','A free university course on security concepts for everyone, with a free certificate.','free'],
    ['Professor Messer','https://www.professormesser.com/','Free video courses that follow the CompTIA A+, Network+ and Security+ objectives.','free'],
    ['Cisco Networking Academy','https://www.netacad.com/','Free networking and security courses with verifiable badges.','free'],
    ['Microsoft Learn: Security','https://learn.microsoft.com/en-us/training/browse/?subjects=security','Free learning paths for SC-900, SC-200, SC-300 and Azure security.','free'],
    ['AWS Skill Builder','https://skillbuilder.aws/','Free AWS courses, including security fundamentals and cloud quests.','freemium'],
    ['Google Cloud Skills Boost','https://www.cloudskillsboost.google/','Hands-on Google Cloud labs and skill badges; introductory content is free.','freemium'],
    ['Hacker101','https://www.hacker101.com/','Free web-hacking video lessons and CTF from HackerOne.','free'],
    ['pwn.college','https://pwn.college/','A free university-built course in Linux, binaries and exploitation, from basics to hard.','free'],
    ['OpenSecurityTraining2','https://p.ost2.fyi/','Free, deep courses on assembly, reverse engineering, firmware and OS internals.','free'],
    ['Antisyphon Training','https://www.antisyphontraining.com/','Practitioner-taught courses with pay-what-you-can options and free webcasts.','freemium']
  ]},
  {id:'practice', title:'Practice labs & CTFs', ico:'flag', blurb:'Places to practise legally. Hands-on hours are what make the theory stick.', items:[
    ['OverTheWire: Bandit','https://overthewire.org/wargames/bandit/','The classic free Linux command-line wargame. Start here.','free'],
    ['picoCTF','https://picoctf.org/','A free, beginner-friendly CTF from Carnegie Mellon, with a year-round practice gym.','free'],
    ['CTFtime','https://ctftime.org/','The calendar of CTF competitions worldwide, plus team rankings and write-ups.','free'],
    ['Hack The Box Labs','https://www.hackthebox.com/','Vulnerable machines and challenges for offensive practice; retired boxes have public write-ups.','freemium'],
    ['VulnHub','https://www.vulnhub.com/','Free downloadable vulnerable VMs to attack in your own lab.','free'],
    ['CyberDefenders','https://cyberdefenders.org/','Blue-team investigation labs: SIEM, memory, network and endpoint forensics.','freemium'],
    ['LetsDefend','https://letsdefend.io/','A SOC-analyst simulator with realistic alerts and a case-management workflow.','freemium'],
    ['Blue Team Labs Online','https://blueteamlabs.online/','Defensive challenges and investigations from the makers of BTL1.','freemium'],
    ['OWASP Juice Shop','https://owasp.org/www-project-juice-shop/','A deliberately insecure web shop covering the OWASP Top 10. Run it locally.','free'],
    ['flAWS.cloud and flAWS2','http://flaws.cloud/','Free AWS misconfiguration challenges, attacker and defender tracks.','free'],
    ['CloudGoat','https://github.com/RhinoSecurityLabs/cloudgoat','Vulnerable-by-design AWS scenarios you deploy into your own account.','free'],
    ['Game of Active Directory (GOAD)','https://github.com/Orange-Cyberdefense/GOAD','A free vulnerable Active Directory lab to build at home for AD attack practice.','free'],
    ['crackmes.one','https://crackmes.one/','Community reverse-engineering challenges sorted by difficulty.','free']
  ]},
  {id:'learnai', title:'Learn AI: free official courses', ico:'chat', blurb:'Courses from the companies that build Claude and ChatGPT, plus trusted beginner courses. Pair them with Path 26.', items:[
    ['Anthropic Academy','https://anthropic.skilljar.com/','Anthropic\'s free course catalogue: Claude 101, AI Fluency, Claude Code and building with the Claude API, with certificates.','free'],
    ['AI Fluency: Framework & Foundations','https://anthropic.skilljar.com/ai-fluency-framework-foundations','Anthropic\'s course on using AI effectively, ethically and safely; certificate after the final assessment.','free'],
    ['AI Fluency for Students','https://anthropic.skilljar.com/ai-fluency-for-students','Applies AI Fluency to studying and learning honestly with AI. Take the foundations course first.','free'],
    ['OpenAI Academy','https://academy.openai.com/','OpenAI\'s free courses on using ChatGPT for study and work; some award badges.','free'],
    ['Elements of AI','https://www.elementsofai.com/','A free, non-technical introduction to AI from the University of Helsinki, with a certificate.','free'],
    ['AI for Everyone (DeepLearning.AI)','https://www.coursera.org/learn/ai-for-everyone','Andrew Ng\'s beginner course on what AI can and cannot do; free to audit.','freemium'],
    ['DeepLearning.AI short courses','https://www.deeplearning.ai/short-courses/','One-to-two-hour courses on prompting, agents and building with LLMs, many made with AI companies.','free'],
    ['Generative AI for Beginners (Microsoft)','https://github.com/microsoft/generative-ai-for-beginners','A free, open lesson series on generative AI concepts and building simple apps.','free'],
    ['Google Machine Learning Crash Course','https://developers.google.com/machine-learning/crash-course','Google\'s free machine learning introduction with interactive visualisations.','free'],
    ['Anthropic prompt engineering tutorial','https://github.com/anthropics/prompt-eng-interactive-tutorial','Anthropic\'s interactive, chapter-by-chapter prompting course with exercises.','free'],
    ['Hugging Face LLM Course','https://huggingface.co/learn/llm-course','A free technical course on how language models and tokenizers work, for later.','free'],
    ['OpenAI Cookbook','https://cookbook.openai.com/','Worked examples for building with OpenAI models, from prompts to agents.','free'],
    ['Google AI Essentials','https://grow.google/ai-essentials/','Google\'s short course on practical AI use at work; paid after a free trial.','paid']
  ]},
  {id:'ai', title:'AI security', ico:'robot', blurb:'References, tools and practice for securing and testing AI systems.', items:[
    ['OWASP GenAI Security Project','https://genai.owasp.org/','The LLM Top 10, the Agentic Top 10 and practical guidance employers expect you to know.','free'],
    ['MITRE ATLAS','https://atlas.mitre.org/','A knowledge base of adversary tactics and techniques against AI systems, in ATT&CK style.','free'],
    ['NIST AI Risk Management Framework','https://www.nist.gov/itl/ai-risk-management-framework','The US framework for governing and measuring AI risk, with a generative-AI profile.','free'],
    ['Gandalf by Lakera','https://gandalf.lakera.ai/','A free prompt-injection game: trick the model into revealing its password, level by level.','free'],
    ['garak','https://github.com/NVIDIA/garak','An open-source LLM vulnerability scanner for jailbreaks, leakage and prompt injection.','free'],
    ['PyRIT','https://github.com/Azure/PyRIT','Microsoft\'s open-source framework for automating generative-AI red teaming.','free'],
    ['promptfoo','https://www.promptfoo.dev/','Open-source evals and red-team test suites for LLM apps, runnable in CI.','freemium'],
    ['Inspect','https://inspect.aisi.org.uk/','The UK AI Security Institute\'s open-source framework for model evaluations.','free'],
    ['Embrace The Red','https://embracethered.com/blog/','Johann Rehberger\'s research on prompt injection, data exfiltration and agent attacks.','free'],
    ['Simon Willison on prompt injection','https://simonwillison.net/tags/prompt-injection/','Clear, regularly updated writing on prompt injection and agent security.','free']
  ]},
  {id:'reference', title:'Frameworks, references & cheat sheets', ico:'scroll', blurb:'The documents and wikis professionals keep open while they work.', items:[
    ['MITRE ATT&CK','https://attack.mitre.org/','The shared map of attacker tactics and techniques used by SOC, CTI and red teams.','free'],
    ['NIST Cybersecurity Framework','https://www.nist.gov/cyberframework','The framework most GRC programmes map to (CSF 2.0).','free'],
    ['CIS Critical Security Controls','https://www.cisecurity.org/controls','A prioritised set of safeguards, with implementation groups for small to large organisations.','free'],
    ['OWASP Top 10','https://owasp.org/www-project-top-ten/','The standard list of web application security risks.','free'],
    ['OWASP ASVS','https://owasp.org/www-project-application-security-verification-standard/','A detailed checklist of application security requirements, used for testing and design.','free'],
    ['OWASP Cheat Sheet Series','https://cheatsheetseries.owasp.org/','Concise, practical guidance on how to build specific things securely.','free'],
    ['CISA Known Exploited Vulnerabilities','https://www.cisa.gov/known-exploited-vulnerabilities-catalog','The list of vulnerabilities attackers are actually exploiting. Patch these first.','free'],
    ['HackTricks','https://book.hacktricks.wiki/','A huge community wiki of pentesting techniques, by protocol and platform.','free'],
    ['PayloadsAllTheThings','https://github.com/swisskyrepo/PayloadsAllTheThings','Payloads and bypasses for web vulnerabilities, organised by bug class.','free'],
    ['GTFOBins','https://gtfobins.github.io/','Unix binaries that can be abused to escalate privileges or bypass restrictions.','free'],
    ['LOLBAS','https://lolbas-project.github.io/','Windows binaries, scripts and libraries attackers "live off the land" with.','free'],
    ['Sigma rules','https://github.com/SigmaHQ/sigma','The open library of vendor-neutral detection rules.','free'],
    ['Atomic Red Team','https://github.com/redcanaryco/atomic-red-team','Small tests mapped to ATT&CK, to check your detections actually fire.','free'],
    ['CyberChef','https://gchq.github.io/CyberChef/','The "cyber Swiss army knife" for decoding, encoding and data analysis in the browser.','free']
  ]},
  {id:'lab', title:'Home lab software', ico:'monitor', blurb:'Free software to build your own practice environment.', items:[
    ['Kali Linux','https://www.kali.org/','The standard penetration-testing Linux distribution.','free'],
    ['VirtualBox','https://www.virtualbox.org/','Free virtualisation to run lab machines on your own laptop.','free'],
    ['Wireshark','https://www.wireshark.org/','The packet analyser every network and SOC role uses.','free'],
    ['Burp Suite Community Edition','https://portswigger.net/burp/communitydownload','The web proxy used for web and API testing; the free edition covers learning.','free'],
    ['Security Onion','https://securityonionsolutions.com/','A free platform for threat hunting, network monitoring and log management.','free'],
    ['Wazuh','https://wazuh.com/','A free, open-source SIEM and XDR for a home SOC lab.','free'],
    ['Ghidra','https://ghidra-sre.org/','A free reverse-engineering suite from the NSA.','free'],
    ['REMnux','https://remnux.org/','A Linux toolkit for analysing malware safely.','free']
  ]},
  {id:'video', title:'YouTube channels', ico:'monitor', blurb:'Free video explanations, walkthroughs and talks.', items:[
    ['John Hammond','https://www.youtube.com/@_JohnHammond','CTF walkthroughs, malware analysis and security news explained.','free'],
    ['IppSec','https://www.youtube.com/@ippsec','Detailed walkthroughs of retired Hack The Box machines; searchable by technique on ippsec.rocks.','free'],
    ['NetworkChuck','https://www.youtube.com/@NetworkChuck','Energetic beginner-friendly networking, Linux and security videos.','free'],
    ['LiveOverflow','https://www.youtube.com/@LiveOverflow','Deep, thoughtful explanations of exploitation and how hacking really works.','free'],
    ['13Cubed','https://www.youtube.com/@13Cubed','Digital forensics and incident response, especially Windows and memory.','free'],
    ['David Bombal','https://www.youtube.com/@davidbombal','Networking, Linux, ethical hacking and career interviews.','free'],
    ['Black Hills Information Security','https://www.youtube.com/@BlackHillsInformationSecurity','Free webcasts on pentesting, defence and the security industry.','free'],
    ['InsiderPhD','https://www.youtube.com/@InsiderPhD','Beginner-friendly bug bounty and web/API hacking.','free'],
    ['SANS Digital Forensics and Incident Response','https://www.youtube.com/@SANSForensics','Talks and summit sessions from DFIR practitioners.','free']
  ]},
  {id:'books', title:'Books', ico:'bookmark', blurb:'Worth reading once you have the basics. Several are free online.', items:[
    ['The Linux Command Line','https://linuxcommand.org/tlcl.php','William Shotts\' complete beginner\'s guide to the shell. Free PDF.','free'],
    ['Security Engineering (Ross Anderson)','https://www.cl.cam.ac.uk/archive/rja14/book.html','The classic on building dependable systems; earlier editions are free online.','free'],
    ['Practical Packet Analysis','https://nostarch.com/packetanalysis3','Using Wireshark to solve real network problems.','paid'],
    ['Real-World Bug Hunting','https://nostarch.com/bughunting','Real bug bounty reports explained, bug class by bug class.','paid'],
    ['Hacking APIs','https://nostarch.com/hacking-apis','A practical guide to testing web APIs.','paid'],
    ['Black Hat Python (2nd edition)','https://nostarch.com/black-hat-python2E','Writing your own offensive tools in Python 3.','paid'],
    ['Practical Malware Analysis','https://nostarch.com/malware','The standard hands-on introduction to analysing Windows malware.','paid'],
    ['Threat Modeling: Designing for Security','https://shostack.org/books/threat-modeling-book','Adam Shostack\'s guide to finding design flaws before you build.','paid']
  ]},
  {id:'listen', title:'Podcasts', ico:'radio', blurb:'Stay current on the commute.', items:[
    ['Darknet Diaries','https://darknetdiaries.com/','True stories from the dark side of the internet. The best way to fall in love with the field.','free'],
    ['Risky Business','https://risky.biz/','Weekly news and analysis for security professionals.','free'],
    ['SANS Internet Stormcast','https://isc.sans.edu/podcast.html','A five-minute daily summary of what attackers are doing.','free'],
    ['Security Now','https://twit.tv/shows/security-now','Long-running weekly show explaining security news in depth.','free'],
    ['Smashing Security','https://www.smashingsecurity.com/','Light-hearted weekly security news for a general audience.','free'],
    ['Critical Thinking Bug Bounty Podcast','https://www.criticalthinkingpodcast.io/','Technical bug bounty techniques from active hunters.','free']
  ]},
  {id:'news', title:'News & newsletters', ico:'mail', blurb:'Follow incidents, vulnerabilities and research as they happen.', items:[
    ['tl;dr sec','https://tldrsec.com/','A weekly curated newsletter of the best security tools, talks and research.','free'],
    ['SANS NewsBites','https://www.sans.org/newsletters/newsbites/','Twice-weekly news summaries with expert commentary.','free'],
    ['BleepingComputer','https://www.bleepingcomputer.com/','Fast, detailed reporting on ransomware, breaches and vulnerabilities.','free'],
    ['Krebs on Security','https://krebsonsecurity.com/','Investigative journalism on cybercrime.','free'],
    ['The Hacker News','https://thehackernews.com/','Daily security news headlines.','free'],
    ['CISA advisories','https://www.cisa.gov/news-events/cybersecurity-advisories','Official US alerts and joint advisories on active threats.','free'],
    ['CERT-In','https://www.cert-in.org.in/','India\'s national computer emergency response team: advisories and vulnerability notes.','free']
  ]},
  {id:'community', title:'Communities & events', ico:'chat', blurb:'Meet people. Most security jobs are found through someone you know.', items:[
    ['OWASP local chapters','https://owasp.org/chapters/','Free meetups on application security in cities worldwide.','free'],
    ['null community','https://null.community/','India\'s open security community, with free monthly meetups in many cities.','free'],
    ['Security BSides','https://www.securitybsides.com/','Low-cost, community-run security conferences around the world.','freemium'],
    ['DEF CON Groups','https://defcongroups.org/','Local hacker meetups affiliated with DEF CON.','free'],
    ['WiCyS (Women in CyberSecurity)','https://www.wicys.org/','A community with mentoring, scholarships and conference support.','freemium'],
    ['r/netsec','https://www.reddit.com/r/netsec/','A moderated feed of technical security research and news.','free']
  ]},
  {id:'career', title:'Careers, jobs & bug bounty', ico:'idcard', blurb:'Understand the job market and earn from your skills.', items:[
    ['NICE Workforce Framework','https://niccs.cisa.gov/workforce-development/nice-framework','The standard catalogue of cybersecurity work roles, tasks and skills.','free'],
    ['CyberSeek','https://www.cyberseek.org/','An interactive map of US security career pathways and job demand.','free'],
    ['ISC2 Cybersecurity Workforce Study','https://www.isc2.org/research','Yearly research on hiring, skills gaps and salaries.','free'],
    ['HackerOne','https://hackerone.com/','A bug bounty platform with public programmes and a Hacktivity feed of disclosed reports.','free'],
    ['Bugcrowd','https://www.bugcrowd.com/','A bug bounty and vulnerability disclosure platform.','free'],
    ['Intigriti','https://www.intigriti.com/','A European bug bounty platform with monthly challenges.','free'],
    ['YesWeHack','https://www.yeswehack.com/','A global bug bounty platform with a free training Dojo.','free']
  ]}
];
const RESOURCE_STARTER = ['OverTheWire: Bandit','TryHackMe','CS50 Cybersecurity (Harvard)','Professor Messer','PortSwigger Web Security Academy','Darknet Diaries'];


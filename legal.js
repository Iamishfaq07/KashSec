/* About, contact, privacy policy and terms of use. Loaded on demand by renderLegal in
   app.js and read at build time by generate-prerender.js for the static
   about, contact, privacy and terms pages. Paragraph bodies may contain authored HTML
   (links, <code>), so only trusted, hand-written text belongs here. */
const LEGAL = {
  about: {
    eyebrow:'About', title:'About KashSec Academy',
    lead:'A free cybersecurity course written for people who are starting from nothing.',
    sections:[
      {h:'Why this exists', p:[
        'Security training is expensive. The well-known platforms charge a monthly subscription, the recognised certifications cost several hundred pounds each, and the free tiers are usually a sample designed to make you buy the rest. If you have money, that is a fair trade. If you do not, the door is shut — and it is shut hardest on exactly the people who would benefit most from walking through it.',
        'KashSec Academy is the course I wanted to exist for those people. Everything on it is free, permanently, with no account required and no trial that expires. There is no premium tier and there is nothing held back.'
      ]},
      {h:'Who it is for', p:[
        'Complete beginners. Not "beginners" in the sense of people who already write code — beginners in the sense of someone who is not sure what a network is. The first path starts at what a computer actually is, and every term is defined the first time it appears.',
        'It is also useful if you are further along and have gaps, which almost everyone does. The paths are independent enough to drop into.'
      ]},
      {h:'How it is written', p:[
        'Plain English, and long. Most free security material is either a listicle or a video; both are easy to consume and hard to learn from. The lessons here are closer to a textbook chapter: they explain why something works, not just the command that does it.',
        'Browser labs use simulations, so you can start without provisioning a virtual machine. Expert cases also include local Python coding exercises, with requirements and limits listed before you start. These training exercises do not replace testing a complete deployed system.'
      ]},
      {h:'How it is paid for', p:[
        'It is not, particularly. The site is static and hosting it costs almost nothing. Advertising may appear on lessons to cover that; if it does, it will be modest and it will never sit between you and the content. Nothing on this site has ever been behind a payment, and that is not going to change.'
      ]},
      {h:'Who makes it', p:[
        'KashSec Academy is written, built and maintained by Ishfaq. You can find me on <a href="https://www.linkedin.com/in/iamishfaq07/" target="_blank" rel="noopener noreferrer me">LinkedIn</a> — connect if you are learning security, working in it, or would like to help make the course better.'
      ]},
      {h:'Corrections', p:[
        'Security material goes out of date and hand-written material contains mistakes. If you find one, please say so — there is a reporting widget on every lesson, and the contact page has the other routes. Corrections are genuinely welcome and get made.'
      ]}
    ]
  },
  contact: {
    eyebrow:'Contact', title:'Get in touch',
    lead:'Corrections, questions, broken things, or anything else.',
    metaDesc:'Contact KashSec Academy to report a lesson error or a broken lab, ask about the free cybersecurity course, or suggest a topic to add.',
    sections:[
      {h:'Reach the author directly', p:[
        'KashSec Academy is built and maintained by Ishfaq. The quickest way to reach me is on LinkedIn — <a href="https://www.linkedin.com/in/iamishfaq07/" target="_blank" rel="noopener noreferrer me">linkedin.com/in/iamishfaq07</a>. Send a message or a connection request; feedback, corrections, collaboration ideas and questions about learning security are all welcome.'
      ]},
      {h:'Reporting a mistake in a lesson', p:[
        'Every lesson has a "report a mistake" control at the bottom. That is the fastest route for anything factual — a wrong command, an outdated tool, a broken link, an explanation that does not hold up. Please include which lesson, since the report does not always carry it.'
      ]},
      {h:'Bugs, suggestions and anything technical', p:[
        'The source repository is currently private. Its issue and edit links are available only to collaborators with access. For everything else — a bug, a feature idea, a lesson you would like to see — message me on <a href="https://www.linkedin.com/in/iamishfaq07/" target="_blank" rel="noopener noreferrer me">LinkedIn</a>. Please do not include sensitive information in a report link or a message.'
      ]},
      {h:'Privacy and data requests', p:[
        'If you have created an account and want your data exported or deleted, you can do both yourself from the progress page without asking anyone. If something is not working, use either route above and say what you need.'
      ]},
      {h:'What this is not', p:[
        'This is not a helpdesk and there is no incident response service behind it. If you are dealing with a live compromise, contact your national cybersecurity centre or a professional responder — not a free course.'
      ]}
    ]
  },
  privacy: {
    eyebrow:'Privacy', title:'Privacy policy',
    lead:'What this site stores, what leaves your device, and what you can do about it. Last updated 28 November 2026.',
    sections:[
      {h:'The short version', p:[
        'You can use the entire course without an account, and if you do, your progress never leaves your browser. If you choose to create an account, your progress is synced to a database so you can pick it up on another device. Page-view and performance analytics are collected for everyone. Advertising may appear and, when it does, is served by Google.',
        'Nothing here is sold, and nothing is shared with anyone beyond the specific services named below.'
      ]},
      {h:'What is stored on your device', p:[
        'Expert Labs stores self-check answers and report drafts in <code>kashsec_expert_labs_v1</code>. Studio stores certification plans, skill marks, practice and notes in <code>kashsec_studio_v1</code>. These records stay on this device. You can export a copy or choose separate text for an unlisted portfolio. Account sync covers course progress.',
        'A full learner backup contains the active course record, saved Studio work and Expert Labs drafts. You can also download each separately. Backup files are unencrypted and may contain notes. KashSec reads them locally and restores the section you choose. If you use account sync, restored course progress can sync to your account.',
        'KashSec progress normally uses one browser-storage entry, <code>kashsec_state_v1</code>. It holds your lesson progress, quiz and exam results, practice-task answers, flashcard scheduling, notes you have written, lessons you have rated, your streak, study-plan settings, starting-route preferences, investigation decisions and analyst notes, playground completion, and display settings. Playground messages and experiment settings are not saved or synced. If this record becomes unreadable, KashSec tries to keep an untouched second local entry, <code>kashsec_state_recovery_v1</code>, so you can download the original data. Clearing this site\'s storage deletes both entries.',
        'This is stored by your browser, on your device. Without an account it is never transmitted anywhere, and it is not readable by this site\'s author or anyone else. Clearing this site’s storage erases its learning records and recovery copies. Export a copy first if you need one.'
      ]},
      {h:'If you create an account (optional)', p:[
        'Accounts are optional. They enable progress sync and portfolio publishing where available. Sign-in is by a one-time link sent to your email address, or through Google. Authentication and storage are handled by Supabase, a third-party database service.',
        'With an account, the following is stored on Supabase\'s servers: your email address, held for authentication; the progress record described above; your lesson ratings, if you rate any lessons; and — only if you separately opt in to the public leaderboard — a display name of your choosing and a count of lessons completed. The leaderboard is off unless you turn it on, and turning it off removes your row.',
        'You can export your progress and delete your cloud account through the account menu where available. The contact page also accepts deletion requests. Deleting your account removes its saved progress and public portfolio snapshot.'
      ]},
      {h:'Optional portfolio publishing', p:[
        'The Skill Record lets you preview a separate public alias, selected evidence text and an optional repository link. Publishing stores that snapshot in Supabase. Anyone with the unlisted link can see it. Course progress and private Studio drafts stay out of the snapshot unless you deliberately include selected text.',
        'Revoke the link from the Skill Record to remove the online snapshot. Other people may keep copies. If you report a snapshot while signed in, Supabase stores the category and your account ID for moderation.'
      ]},
      {h:'Analytics', p:[
        'The site is served by Cloudflare. Cloudflare Web Analytics counts page views and measures how fast pages load, without cookies and without tracking you across other sites. It is used in aggregate to see which lessons people read and which pages are slow. It is not used to build a profile of you and is not tied to an account.',
        'Vercel Web Analytics and Speed Insights are included only for the site\'s Vercel deployment and do not run on kashsec.com.',
        'To be exact about the mechanism: like any web host, Cloudflare sees your IP address and browser as part of each ordinary request.'
      ]},
      {h:'Advertising', p:[
        'This site participates in Google AdSense. When ads are being served, Google and its partners may use cookies or similar identifiers to select and measure them, including based on your prior visits to this and other sites.',
        'You can control this directly at Google\'s <a href="https://myadcenter.google.com/" target="_blank" rel="noopener noreferrer">My Ad Center</a>, and opt out of personalised advertising there or at <a href="https://optout.aboutads.info/" target="_blank" rel="noopener noreferrer">aboutads.info</a>. In the EU and UK, a consent prompt is shown before any personalised advertising cookie is set.'
      ]},
      {h:'What this site does not do', p:[
        'There is no tracking pixel, no session recording, no heatmap tool, no fingerprinting script, and no advertising network other than the one named above. Private course work follows the storage and sync options above. Search queries and tool input stay in your browser. Nothing is sold or licensed to a data broker.',
        'The security tools on this site process everything in your browser. Text you paste into an encoder, a hash identifier or a header analyser is not uploaded anywhere.'
      ]},
      {h:'Orbit career tools', p:[
        'Resume Builder, Interview Prep and Interview Questions load tools from orbitanswer.com inside KashSec. Orbit receives your browser request when you open a tool. KashSec does not send your course progress or account details to Orbit.',
        'The resume editor scores your draft in the browser. Using the separate ATS checker sends the file or text you submit to Orbit for analysis. Speaking during practice requires microphone permission. See the <a href="https://orbitanswer.com/privacy" target="_blank" rel="noopener noreferrer">Orbit privacy policy</a>.'
      ]},
      {h:'Links to other sites', p:[
        'Lessons and career pages link to outside sites, including Orbit (orbitanswer.com), the job-search site made by the same team. These are ordinary links that open in a new tab. Links to Orbit carry a campaign tag (utm_source=kashsec and the page the link was on) so Orbit can count visits from KashSec; nothing else about you, your progress or your account is passed on. Each site you visit has its own privacy policy.'
      ]},
      {h:'Children', p:[
        'This site is not directed at children under 13 and no account should be created by one. Nothing here is knowingly collected from a child.'
      ]},
      {h:'Your choices', p:[
        'You can use the site without an account; your learning progress then stays in your browser, while page analytics and any advertising still operate as described above. Delete local progress by clearing site storage in your browser settings. Export progress from the progress page, revoke portfolio links from the Skill Record, or request account deletion from the contact page. Opt out of personalised advertising with the links above. The lessons and tools work if third-party analytics are blocked.'
      ]},
      {h:'Changes and contact', p:[
        'If what the site collects changes, this page changes in the same update, and the date at the top moves. Questions about any of it go through the <a href="#/contact">contact page</a>.'
      ]}
    ]
  },
  terms: {
    eyebrow:'Terms', title:'Terms of use',
    lead:'The conditions of using this site. Short, and mostly about not committing crimes. Last updated 3 August 2026.',
    sections:[
      {h:'Using the site', p:[
        'KashSec Academy is free to use for personal learning. No account is required, no payment is taken, and no permission needs to be asked to read anything here.',
        'The site is provided as it is, with no warranty of any kind. It may be unavailable, it may contain errors, and it may change without notice.'
      ]},
      {h:'Lawful use — read this one', p:[
        'This site teaches offensive security techniques, because you cannot defend a system you do not understand how to attack. Everything taught here is intended for systems you personally own, or systems whose owner has given you explicit, documented permission to test.',
        'Accessing a computer system without authorisation is a criminal offence in most countries — including under the Computer Misuse Act in the UK, the Computer Fraud and Abuse Act in the US, and the Information Technology Act in India. Curiosity is not a defence, "no harm was done" is not a defence, and neither is having learned the technique here.',
        'You are solely responsible for what you do with anything you learn on this site. The author accepts no liability for it.'
      ]},
      {h:'Accuracy', p:[
        'Security material dates quickly and this is written by one person. It is checked, but it is not peer-reviewed, and it is not professional advice. Do not rely on it for a decision that carries real risk — verify against vendor documentation and current advisories.'
      ]},
      {h:'Certificates', p:[
        'The completion certificate this site generates is a personal record, not an accredited qualification. It is not issued by an examining body, it is not verified by anyone, and no employer is obliged to recognise it. It says you finished a free course, which is exactly what it should say.'
      ]},
      {h:'Content and reuse', p:[
        'The lessons, labs, tools and code are the work of the author. You are welcome to read, quote and link to them, and to use them to teach yourself or someone else. Wholesale republication of the course as your own is not on.',
        'Third-party names, tools and certifications mentioned throughout belong to their respective owners and are referred to descriptively.'
      ]},
      {h:'Changes', p:[
        'These terms may be updated. The date above moves when they are.'
      ]}
    ]
  }
};

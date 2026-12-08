export const EXTERNAL_PRACTICE_PATH = '/practice/external/';
export const EXTERNAL_PRACTICE_REVIEWED = '2026-12-08';

export const EXTERNAL_PRACTICE_TOPICS = [
  {
    id: 'foundations', label: 'Cybersecurity foundations', paths: [0, 1, 6, 9, 10],
    local: ['/foundations/', 'KashSec Foundations'],
    resources: [
      {
        title: 'Cisco Networking Academy · Introduction to Cybersecurity',
        url: 'https://www.netacad.com/courses/introduction-to-cybersecurity',
        format: 'Self-paced course · Cisco account',
        task: 'Work through the beginner activities and explain which control protects each scenario.'
      },
      {
        title: 'UK NCSC · Small Organisations Guide',
        url: 'https://www.ncsc.gov.uk/collection/small-organisations-guide-to-cyber-security',
        format: 'Guided checklist',
        browserReady: true,
        task: 'Choose a recommendation for a fictional small team and describe how you would verify that it is in place.'
      },
      {
        title: 'NIST · Privacy Framework',
        url: 'https://www.nist.gov/privacy-framework',
        format: 'Framework and worked profiles',
        browserReady: true,
        task: 'Choose one data flow in a fictional service. Record why it collects each field and which fields it can leave out.'
      }
    ]
  },
  {
    id: 'linux', label: 'Linux and shell', paths: [3],
    local: ['/labs/terminal.html', 'Terminal Simulator'],
    resources: [
      {
        title: 'LabEx · Linux',
        url: 'https://labex.io/learn/linux',
        format: 'Hosted terminal labs · account and access tiers',
        task: 'Practice navigating files and checking permissions in the provided terminal.'
      },
      {
        title: 'ShellCheck · Shell script analysis',
        url: 'https://www.shellcheck.net/',
        format: 'Interactive script checker',
        browserReady: true,
        task: 'Load the built-in sample and pick one warning. Edit the sample, run the checker again, and explain the change.'
      }
    ]
  },
  {
    id: 'python', label: 'Python and automation', paths: [4],
    local: ['/lesson/04-python/', 'Python path'],
    resources: [
      {
        title: 'LearnPython.org · Interactive Python',
        url: 'https://www.learnpython.org/',
        format: 'Browser exercises',
        browserReady: true,
        task: 'Practise strings, conditions and loops on sample data before parsing a training log.'
      },
      {
        title: 'Python Tutor · Code Visualizer',
        url: 'https://pythontutor.com/visualize.html',
        format: 'Interactive code stepper',
        browserReady: true,
        task: 'Step through a short loop that counts entries in a fictional log. Watch the counter change after each iteration.'
      }
    ]
  },
  {
    id: 'network', label: 'Networking and packet analysis', paths: [2, 12],
    local: ['/labs/pcap.html', 'Packet Capture Viewer'],
    resources: [
      {
        title: 'Wireshark · Sample Captures',
        url: 'https://wiki.wireshark.org/SampleCaptures',
        format: 'Downloadable traces · local Wireshark',
        task: 'Choose a basic DNS or TLS trace and identify the endpoints and message order.'
      },
      {
        title: 'DNSimple · How DNS Works',
        url: 'https://dnsimple.com/comics/how-dns-works/',
        format: 'Illustrated walkthrough',
        browserReady: true,
        task: 'Follow a DNS lookup and sketch where a resolver gets its answer. Mark where a cached result can shorten the lookup.'
      }
    ]
  },
  {
    id: 'soc', label: 'SOC, forensics and incident response', paths: [],
    local: ['/practice/evidence-custody/', 'Evidence custody check'],
    resources: [
      {
        title: 'CyberDefenders · Blue Team Labs',
        url: 'https://cyberdefenders.org/blueteam-ctf-challenges/',
        format: 'Hosted defensive exercises · account and access tiers',
        task: 'Choose a log analysis or digital forensics case and write a timeline that cites the supplied evidence.'
      },
      {
        title: 'NCSC · Exercise in a Box',
        url: 'https://www.ncsc.gov.uk/section/exercise-in-a-box/overview',
        format: 'Guided tabletop exercises · team format',
        task: 'Use a tabletop to agree who declares an incident and what evidence the team needs for recovery.'
      },
      {
        title: 'NIST · Incident Response Recommendations',
        url: 'https://csrc.nist.gov/pubs/sp/800/61/r3/final',
        format: 'Incident response guide',
        browserReady: true,
        task: 'Use the response and recovery guidance to write three handoff questions for the fictional outage in the related KashSec exercise.'
      },
      {
        title: 'RegexOne · Interactive Regular Expressions',
        url: 'https://regexone.com/',
        format: 'Interactive pattern exercises',
        browserReady: true,
        task: 'Complete the lessons on digits and character classes, then explain why a pattern should match an event ID without matching unrelated text.'
      }
    ]
  },
  {
    id: 'appsec', label: 'Web and API security', paths: [5, 11, 21], expertTrack: 'AppSec',
    local: ['/practice/control-verification/', 'Turn a threat model into regression tests'],
    resources: [
      {
        title: 'OWASP Application Security Verification Standard',
        url: 'https://asvs.owasp.org/',
        format: 'Verification standard · browser',
        browserReady: true,
        task: 'Choose an access-control requirement and write an expected-allow and expected-deny acceptance check.'
      },
      {
        title: 'OWASP Threat Dragon',
        url: 'https://owasp.org/projects/threat-dragon',
        format: 'Threat modeling tool · web and desktop options',
        task: 'Diagram a fictional API and label which service enforces each trust boundary.'
      },
      {
        title: 'MDN · Cache-Control',
        url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control',
        format: 'Header reference with examples',
        browserReady: true,
        task: 'Compare the directives for a public image and a private account page. Write the expected behavior for a shared cache.'
      },
      {
        title: 'Chrome for Developers · Inspect Network Activity',
        url: 'https://developer.chrome.com/docs/devtools/network/',
        format: 'Guided browser walkthrough · Chrome',
        browserReady: true,
        task: 'Use the tutorial page to inspect a response and compare its status, headers and timing information.'
      }
    ]
  },
  {
    id: 'mobile', label: 'Mobile security', paths: [13],
    local: ['/practice/mobile-storage/', 'Mobile backup policy review'],
    resources: [
      {
        title: 'OWASP Mobile Application Security Verification Standard',
        url: 'https://mas.owasp.org/MASVS/',
        format: 'Verification standard · browser',
        browserReady: true,
        task: 'Choose a storage control and describe what you would verify before approving an app release.'
      },
      {
        title: 'Android Developers · Data and File Storage',
        url: 'https://developer.android.com/training/data-storage',
        format: 'Platform guide with storage options',
        browserReady: true,
        task: 'Choose a storage location for a private draft and a shared export. Explain which audience should be able to read each file.'
      }
    ]
  },
  {
    id: 'assessment', label: 'Assessment scope and disclosure', paths: [14, 15, 19, 20],
    local: ['/research/kashsec-authorized-report/', 'Authorized-scope reporting case'],
    resources: [
      {
        title: 'HackerOne · Disclosure Guidelines',
        url: 'https://www.hackerone.com/terms/disclosure-guidelines',
        format: 'Reporting guidance · browser',
        browserReady: true,
        task: 'Draft a fictional report with a clear scope, evidence summary and proposed verification. Record which disclosure questions still require program approval.'
      },
      {
        title: 'CERT/CC · Guide to Coordinated Vulnerability Disclosure',
        url: 'https://certcc.github.io/CERT-Guide-to-CVD/',
        format: 'Disclosure guide',
        browserReady: true,
        task: 'Sketch a timeline for a fictional report, from acknowledgement through a verified fix and coordinated publication.'
      }
    ]
  },
  {
    id: 'systems', label: 'Systems and binary foundations', paths: [7, 16],
    local: ['/lesson/07-windows-security/', 'Windows Security path'],
    resources: [
      {
        title: 'OpenSecurityTraining · Introduction to x86',
        url: 'https://opensecuritytraining.info/IntroX86.html',
        format: 'Course materials · local debugger for exercises',
        task: 'Use the introductory material to follow control flow through a benign sample program.'
      },
      {
        title: 'Compiler Explorer',
        url: 'https://godbolt.org/',
        format: 'Interactive compiler and assembly viewer',
        browserReady: true,
        task: 'Compile a harmless function that doubles a number. Compare the output at two optimization settings and note what stayed equivalent.'
      }
    ]
  },
  {
    id: 'cloud', label: 'Cloud and IAM', paths: [8, 24], expertTrack: 'Cloud',
    local: ['/expert-labs/cloud-scope.html', 'Cloud permissions with a tenant boundary'],
    resources: [
      {
        title: 'AWS IAM Policy Simulator',
        url: 'https://policysim.aws.amazon.com/home/index.jsp',
        format: 'Hosted simulator · AWS sign-in',
        task: 'Model a fictional role with one approved read and compare simulated allow and deny results.'
      },
      {
        title: 'Microsoft Learn · Secure your cloud data',
        url: 'https://learn.microsoft.com/en-us/training/paths/secure-your-cloud-data/',
        format: 'Guided training · exercise requirements vary',
        task: 'Trace which controls protect storage, keys and access for a cloud workload.'
      },
      {
        title: 'Open Policy Agent · Rego Playground',
        url: 'https://play.openpolicyagent.org/',
        format: 'Interactive policy editor',
        browserReady: true,
        task: 'Use synthetic identities to model a policy that allows a report owner and denies a different user. Compare the two decisions.'
      }
    ]
  },
  {
    id: 'malware', label: 'Static analysis and detection', paths: [17],
    local: ['/labs/malwarestrings.html', 'Malware Strings Triage Lab'],
    resources: [
      {
        title: 'Mandiant · capa',
        url: 'https://github.com/mandiant/capa',
        format: 'Static analysis tool · local install',
        task: 'Analyze a benign executable you control and compare the reported capabilities with its documented behavior.'
      },
      {
        title: 'GCHQ · CyberChef',
        url: 'https://gchq.github.io/CyberChef/',
        format: 'Interactive data workbench',
        browserReady: true,
        task: 'Run SHA-256 on a short training string. Change one character, compare the digests and explain what the comparison can establish.'
      }
    ]
  },
  {
    id: 'delivery', label: 'DevSecOps and supply chain', paths: [22],
    local: ['/practice/vex-evidence-review/', 'Review VEX against build evidence'],
    resources: [
      {
        title: 'GitHub Skills · Secure Repository Supply Chain',
        url: 'https://github.com/skills/secure-repository-supply-chain',
        format: 'Guided repository exercise · GitHub account',
        task: 'Use the provided training repository to review dependency changes and identify what evidence would block a release.'
      },
      {
        title: 'Git School · Visualizing Git',
        url: 'https://git-school.github.io/visualizing-git/',
        format: 'Interactive Git graph',
        browserReady: true,
        task: 'Make two commits on separate branches in the sandbox. Identify which commit would be reviewed for a fictional release.'
      }
    ]
  },
  {
    id: 'grc', label: 'Governance, risk and compliance', paths: [23, 25],
    local: ['/labs/vendortiering.html', 'Vendor Risk Tiering Simulator'],
    resources: [
      {
        title: 'NIST · Cybersecurity Framework',
        url: 'https://www.nist.gov/cyberframework',
        format: 'Framework and profiles · browser',
        browserReady: true,
        task: 'Draft a current and target profile for a fictional team. Choose one improvement and name the evidence that would show it is working.'
      },
      {
        title: 'NIST · Guide to Operational Technology Security',
        url: 'https://csrc.nist.gov/pubs/sp/800/82/r3/final',
        format: 'Operational technology security guide',
        browserReady: true,
        task: 'Choose an operational constraint from the guide. Explain how it would affect who approves a maintenance change in a fictional plant.'
      }
    ]
  },
  {
    id: 'ai-security', label: 'AI and MCP security', paths: [18], expertTrack: 'AI Security',
    local: ['/expert-labs/agent-tool-boundary.html', 'AI tools inside the task boundary'],
    resources: [
      {
        title: 'OWASP FinBot · Architecture',
        url: 'https://github.com/GenAI-Security-Project/finbot-ctf/blob/main/docs/architecture.md#system-architecture-diagram',
        format: 'Architecture review · browser',
        browserReady: true,
        task: 'Read the system diagram and identify where the application should check an agent’s authorization and record approvals.'
      },
      {
        title: 'Lakera · LLM Security Deployment Practices',
        url: 'https://www.lakera.ai/blog/llm-security',
        format: 'Deployment guide · browser',
        browserReady: true,
        task: 'Choose a proposed application and write a release check for data handling, human review and incident monitoring.'
      },
      {
        title: 'Model Context Protocol · Security Best Practices',
        url: 'https://modelcontextprotocol.io/specification/latest/basic/security_best_practices',
        format: 'Security guidance · browser',
        browserReady: true,
        task: 'Use the guidance to review a proposed MCP deployment and identify who can approve tool access, what credentials it receives and what gets logged.'
      },
      {
        title: 'JSON Schema · Creating Your First Schema',
        url: 'https://json-schema.org/learn/getting-started-step-by-step',
        format: 'Guided schema examples',
        browserReady: true,
        task: 'Draft an input schema for a read-only AI tool. Include the required fields and describe a case where the application should ask for more information.'
      }
    ]
  },
  {
    id: 'ai-basics', label: 'AI fundamentals', paths: [26],
    local: ['/labs/ai-teach.html', 'Teach the Machine'],
    resources: [
      {
        title: 'Google · Teachable Machine',
        url: 'https://teachablemachine.withgoogle.com/',
        format: 'Browser experiment · bring non-sensitive samples',
        browserReady: true,
        task: 'Train a small classifier and check how it handles a sample you held back.'
      },
      {
        title: 'Google · Classification Metrics',
        url: 'https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall',
        format: 'Interactive lessons and worked examples',
        browserReady: true,
        task: 'Compare precision and recall for sample predictions. Explain which error matters most for a fictional triage assistant.'
      }
    ]
  }
];

export function externalPracticeHref(track) {
  const topic = EXTERNAL_PRACTICE_TOPICS.find(item => item.expertTrack === track);
  return EXTERNAL_PRACTICE_PATH + (topic ? `?topic=${topic.id}` : '');
}

export function externalPracticeTopic(query) {
  const params = new URLSearchParams(query);
  const id = params.get('topic');
  const path = params.get('path');
  const number = path && /^\d{1,2}$/.test(path) ? Number(path) : null;
  return EXTERNAL_PRACTICE_TOPICS.find(topic => topic.id === id ||
    (!id && topic.paths.includes(number)))?.id || '';
}

function externalPracticeCards(escape) {
  return EXTERNAL_PRACTICE_TOPICS.map(({ id, label, local, resources }) => `
    <section class="external-topic" data-external-topic="${escape(id)}" aria-labelledby="external-topic-${escape(id)}">
      <div class="external-topic-head">
        <h2 id="external-topic-${escape(id)}">${escape(label)}</h2>
        <a class="external-related" href="${escape(local[0])}">KashSec practice <span class="sr-only">for ${escape(label)}: ${escape(local[1])}</span><span aria-hidden="true">→</span></a>
      </div>
      <ul class="external-resources">${resources.map(resource => `
        <li class="external-resource" data-external-resource${resource.browserReady ? ' data-browser-ready' : ''}>
          <p class="external-resource-meta">${resource.browserReady ? '<span class="external-access">Free · no sign-in</span>' : ''}<span>${escape(resource.format)}</span></p>
          <h3>${escape(resource.title)}</h3>
          <p class="external-task">${escape(resource.task)}</p>
          <a class="external-open" href="${escape(resource.url)}" target="_blank" rel="noopener noreferrer">Open resource <span class="sr-only">: ${escape(resource.title)} (opens in a new tab)</span><span class="external-arrow" aria-hidden="true"></span></a>
        </li>`).join('')}</ul>
    </section>`).join('');
}

export function externalPracticePage(escape, interactive = false) {
  const resources = EXTERNAL_PRACTICE_TOPICS.flatMap(topic => topic.resources);
  const freeResources = resources.filter(resource => resource.browserReady).length;
  return `
    <section class="sec external-library">
      <nav class="lab-collection-tabs" aria-label="Lab collections">
        <a href="/labs/">All labs</a>
        <a href="/expert-labs/">Expert Labs</a>
        <a href="/practice/external/" aria-current="page">External practice</a>
      </nav>
      <div class="external-hero">
        <div class="external-intro">
          <h1>External practice</h1>
          <p>Find exercises, tools and guides by topic. Each resource shows what to try and how to get started.</p>
        </div>
        <dl class="external-summary" aria-label="Library totals">
          <div><dt>Resources</dt><dd>${resources.length}</dd></div>
          <div><dt>Free in browser</dt><dd>${freeResources}</dd></div>
        </dl>
      </div>
${interactive ? `        <form class="external-controls" role="search" aria-label="Filter external practice">
          <label for="ksExternalSearch">Search resources<input id="ksExternalSearch" type="search" maxlength="100" placeholder="Try DNS, Python or Android"></label>
          <label for="ksExternalTopic">Practice topic<select id="ksExternalTopic">
            <option value="">All topics</option>
            ${EXTERNAL_PRACTICE_TOPICS.map(topic => `<option value="${escape(topic.id)}">${escape(topic.label)}</option>`).join('')}
          </select></label>
          <label class="external-free"><input type="checkbox" id="ksExternalBrowser"> Free in browser, no sign-in</label>
        </form>
        <div class="external-results">
          <p id="ksExternalCount" role="status"></p>
          <button id="ksExternalReset" class="external-reset" type="button" hidden>Clear filters</button>
        </div>
        <p id="ksExternalEmpty" class="external-empty" hidden>No resources match. Try a shorter search or clear the filters.</p>
      ` : ''}
      <div class="external-topics">${externalPracticeCards(escape)}</div>
      <p class="external-note">Provider links checked <time datetime="${EXTERNAL_PRACTICE_REVIEWED}">${EXTERNAL_PRACTICE_REVIEWED}</time>.</p>
    </section>`;
}

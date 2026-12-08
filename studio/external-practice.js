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
        task: 'Practise strings, conditions and loops on sample data before parsing a training log.'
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
        task: 'Choose an access-control requirement and write an expected-allow and expected-deny acceptance check.'
      },
      {
        title: 'OWASP Threat Dragon',
        url: 'https://owasp.org/projects/threat-dragon',
        format: 'Threat modeling tool · web and desktop options',
        task: 'Diagram a fictional API and label which service enforces each trust boundary.'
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
        task: 'Choose a storage control and describe what you would verify before approving an app release.'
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
        task: 'Draft a fictional report with a clear scope, evidence summary and proposed verification. Record which disclosure questions still require program approval.'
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
        task: 'Draft a current and target profile for a fictional team. Choose one improvement and name the evidence that would show it is working.'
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
        task: 'Read the system diagram and identify where the application should check an agent’s authorization and record approvals.'
      },
      {
        title: 'Lakera · LLM Security Deployment Practices',
        url: 'https://www.lakera.ai/blog/llm-security',
        format: 'Deployment guide · browser',
        task: 'Choose a proposed application and write a release check for data handling, human review and incident monitoring.'
      },
      {
        title: 'Model Context Protocol · Security Best Practices',
        url: 'https://modelcontextprotocol.io/specification/latest/basic/security_best_practices',
        format: 'Security guidance · browser',
        task: 'Use the guidance to review a proposed MCP deployment and identify who can approve tool access, what credentials it receives and what gets logged.'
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
        task: 'Train a small classifier and check how it handles a sample you held back.'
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

export function externalPracticeCards(escape) {
  return EXTERNAL_PRACTICE_TOPICS.map(({ id, label, local, resources }) => `
    <section class="ks-card" data-external-topic="${escape(id)}">
      <h2>${escape(label)}</h2>
      <ul>${resources.map(resource => `
        <li>
          <h3><a href="${escape(resource.url)}" target="_blank" rel="noopener noreferrer">${escape(resource.title)} <span class="sr-only">(opens in a new tab)</span></a></h3>
          <p class="ks-meta">${escape(resource.format)}</p>
          <p>${escape(resource.task)}</p>
        </li>`).join('')}</ul>
      <p>Practise here first · <a href="${escape(local[0])}">${escape(local[1])}</a></p>
    </section>`).join('');
}

import {
  BookCoverConfig,
  BookSpread,
  ProjectLink,
  ProjectSpread,
} from '@/types/book';

export const PROFILE_INFO = {
  name: 'Akhil Reddy',
  fullName: 'Pesaru Akhil Kumar Reddy',
  role: 'Full-Stack & AI Systems Engineer',
  education:
    'B.Tech Computer Science (2023–2027) • Sir Padampat Singhania University (CGPA: 8.04)',
  experience:
    'Full-Stack Developer & AI Intern — Larsen & Toubro (Digital TI Team)',
  location: 'Hyderabad / Udaipur, India',
  email: 'akhilkumarreddy2006@gmail.com',
  links: {
    github: 'https://github.com/akhilreddy59',
    linkedin: 'https://linkedin.com/in/akhilkumarreddy09',
    trailblazer: 'https://www.salesforce.com/trailblazer/akhilreddy09',
    ourLetters: 'https://ourletters9.vercel.app',
    ourLinks: 'https://ourlinks9.vercel.app/',
    resume: '/resume.pdf',
  },
  certifications: [
    'Microsoft Certified: Fabric Data Engineer Associate',
    '350+ Google Cloud Skills Boost Hands-On Labs',
    'Coordinator — L33tL3g10n Programming Club (SPSU)',
    'Smart India Hackathon (2x Participant) & Adobe Hackathon Round 2',
  ],
};

export const BOOK_COVER: BookCoverConfig = {
  monogram: 'AR // 26',
  title: 'AKHIL REDDY',
  subtitle: 'Selected Systems, Full-Stack & Applied AI',
  author: 'PESARU AKHIL KUMAR REDDY',
  editionYear: '2026 EDITION',
  prompt: 'CLICK TO OPEN VOLUME',
};

export const BOOK_CHAPTERS: ProjectSpread[] = [
  {
    id: 'ourletters-ourlinks',
    folioLeft: '01',
    folioRight: '02',
    chapterLabel: 'CHAPTER I • EPHEMERAL WEB & PRIVACY SYSTEMS',
    title: 'OurLetters & OurLinks',
    subtitle: 'Tactile Ephemeral Letter Composer & Self-Destructing URL Engine',
    narrative:
      'Digital communication often lacks both physical intimacy and strict data expiration. I built OurLetters—a wax-seal letter composer supporting private signed audio/voice notes, music embeds, and one-time burn-after-reading delivery—alongside OurLinks, an anonymous HTTP 302 URL shortener with self-destruct triggers and automated database cleanup.',
    architecturePoints: [
      'Automated minute-by-minute & daily row/storage expiry via PostgreSQL pg_cron, Supabase Vault, and Bearer-protected cron routes.',
      'Enforced strict Row Level Security (RLS), server-only service-role mutations, and private time-limited signed URLs for 3.5 MB audio clips.',
      'Built cryptographic 22-character letter tokens, 45s browser voice recording, QR code PNG generation, and 410-style expired link handling.',
    ],
    stack: [
      'Next.js 15',
      'TypeScript',
      'Supabase',
      'PostgreSQL pg_cron',
      'RLS',
      'Vercel',
    ],
    diagramNodes: [
      {
        label: 'Wax-Seal UI / QR Engine',
        detail: 'Browser Voice Recorder & Slug Validator',
      },
      {
        label: 'Server-Only API Routes',
        detail: '22-Char Crypto Tokens & 302 Redirects',
      },
      {
        label: 'Supabase Storage + RLS',
        detail: 'Private Signed Audio URLs & Zero Public Access',
      },
      {
        label: 'pg_cron + Vault Worker',
        detail: 'Automated Row & Bucket Purge on Expiry',
      },
    ],
    metrics: [
      { value: '2 Live Apps', label: 'Deployed on Vercel' },
      { value: 'Zero-Leak', label: 'RLS + Signed Storage' },
    ],
    liveUrl: 'https://ourletters9.vercel.app',
    secondaryLiveUrl: 'https://ourlinks9.vercel.app/',
    secondaryLiveLabel: 'LAUNCH OURLINKS ↗',
    githubUrl: 'https://github.com/akhilreddy59',
    marginNote: 'LIVE PRODUCTION • 2026',
  },
  {
    id: 'workforce-rag',
    folioLeft: '03',
    folioRight: '04',
    chapterLabel: 'CHAPTER II • ENTERPRISE DATA & RAG',
    title: 'Workforce Analytics & Enterprise RAG',
    subtitle:
      'Built during Full-Stack & AI Internship at Larsen & Toubro (Digital TI)',
    narrative:
      'Enterprise tender and workforce operations generate massive tabular logs that are slow to reconcile manually. I engineered an automated Python reconciliation pipeline and a 13-table relational schema for the Task Karo tender platform, paired with a production RAG assistant for instant operational querying.',
    architecturePoints: [
      'Automated reconciliation across 600,000+ Excel workforce records with zero manual drift.',
      'Designed normalized 13-table SQL schema powering enterprise task and tender tracking.',
      'Built semantic retrieval pipeline using LangChain, ChromaDB, and Groq Llama-3.',
    ],
    stack: ['Python', 'SQL', 'LangChain', 'ChromaDB', 'Groq Llama-3', 'React'],
    diagramNodes: [
      {
        label: '600K+ Raw Records',
        detail: 'Automated Python ETL & Validation',
      },
      { label: '13-Table Core DB', detail: 'Task Karo Tender Schema' },
      {
        label: 'ChromaDB + LangChain',
        detail: 'Vector Indexing & Context Retrieval',
      },
      { label: 'Groq Inference', detail: 'Sub-second Enterprise Q&A' },
    ],
    metrics: [
      { value: '600K+', label: 'Records Reconciled' },
      { value: '13', label: 'Relational Tables' },
    ],
    githubUrl: 'https://github.com/akhilreddy59',
    marginNote: 'L&T DIGITAL TI • CHENNAI',
  },
  {
    id: 'multimodal-ai',
    folioLeft: '05',
    folioRight: '06',
    chapterLabel: 'CHAPTER III • MULTIMODAL & SPATIAL AI',
    title: 'Decidr & UX Archeologist',
    subtitle: 'Autonomous Product Intelligence & Video Bug-Report Reasoning',
    narrative:
      'Debugging user friction from raw screen recordings and product telemetry typically requires hours of manual review. I built two complementary AI platforms: UX Archeologist to analyze bug-report videos frame-by-frame via Gemini Multimodal APIs, and Decidr to synthesize product strategy inside an interactive spatial interface.',
    architecturePoints: [
      'Ingested screen-capture videos into Gemini Multimodal API to pinpoint UI failures and reproduction steps.',
      'Engineered Decidr with Next.js 15, Claude API, Zustand, and React Three Fiber for 3D decision mapping.',
      'Delivered structured root-cause diagnostics and actionable UX fixes in seconds.',
    ],
    stack: [
      'Next.js 15',
      'TypeScript',
      'Gemini Multimodal',
      'Claude API',
      'Three.js',
      'Zustand',
    ],
    diagramNodes: [
      {
        label: 'Session Video / Telemetry',
        detail: 'Frame & Event Extraction',
      },
      {
        label: 'Gemini & Claude Reasoning',
        detail: 'Multimodal Fault Diagnosis',
      },
      {
        label: 'Spatial 3D Canvas',
        detail: 'React Three Fiber Visualization',
      },
      { label: 'Actionable Audit', detail: 'Repro Steps & Fix Specs' },
    ],
    metrics: [
      { value: '2 Apps', label: 'Built for Devpost' },
      { value: 'Multimodal', label: 'Video + Text AI' },
    ],
    githubUrl: 'https://github.com/akhilreddy59',
    marginNote: 'APPLIED AI • 2025',
  },
  {
    id: 'mentoraid-notesnest',
    folioLeft: '07',
    folioRight: '08',
    chapterLabel: 'CHAPTER IV • FULL-STACK SAAS PLATFORMS',
    title: 'MentorAid & NotesNest',
    subtitle:
      'Multi-Role Student Analytics SaaS & High-Throughput Academic Hub',
    narrative:
      'Academic institutions need real-time visibility into student performance alongside low-latency resource sharing. I architected MentorAid as a multi-role analytics SaaS platform and built NotesNest with compound database indexing and automated CI pipelines.',
    architecturePoints: [
      'Built role-based access control (Admin, Mentor, Student) with JWT auth and Redux state management.',
      'Optimized MongoDB Atlas queries with compound indexing, cutting query latency by 25%.',
      'Configured GitHub Actions CI workflows for automated testing and zero-downtime deployments.',
    ],
    stack: [
      'React',
      'TypeScript',
      'Node.js',
      'PostgreSQL',
      'MongoDB Atlas',
      'Redux',
      'GitHub Actions',
    ],
    diagramNodes: [
      { label: 'RBAC Gateway', detail: 'JWT + Role Middleware' },
      { label: 'Analytics Engine', detail: 'PostgreSQL & Redux Store' },
      { label: 'Compound Indexes', detail: 'MongoDB Atlas (-25% Latency)' },
      { label: 'CI/CD Pipeline', detail: 'Automated GitHub Actions' },
    ],
    metrics: [
      { value: '-25%', label: 'Query Latency' },
      { value: '3 Roles', label: 'RBAC SaaS Architecture' },
    ],
    githubUrl: 'https://github.com/akhilreddy59',
    marginNote: 'FULL-STACK ARCHITECTURE',
  },
  {
    id: 'ai-agents-cli',
    folioLeft: '09',
    folioRight: '10',
    chapterLabel: 'CHAPTER V • AGENTS, VOICE & DEV TOOLING',
    title: 'Ollama File Editor, Voice Agent & Campus Kiosk',
    subtitle:
      'Local-First Developer CLI, Real-Time Voice AI & Edge Campus Assistant',
    narrative:
      'Beyond web platforms, I build developer tools and edge AI assistants that run fast on local hardware. From an open-source CLI that edits codebases via local Ollama models to a Raspberry Pi campus kiosk and a low-latency voice agent, every system prioritizes responsiveness.',
    architecturePoints: [
      'Published ollama-file-editor on GitHub: automated file refactoring using local Ollama or custom LLM APIs.',
      'Built Free AI Voice Agent with FastAPI, Groq Whisper speech-to-text, Llama-3, and React Native.',
      'Engineered spsu_kiosk on Raspberry Pi using structured markdown knowledge retrieval.',
    ],
    stack: [
      'Python',
      'FastAPI',
      'Ollama',
      'Groq Whisper',
      'React Native',
      'n8n',
      'Docker',
    ],
    diagramNodes: [
      { label: 'Local / Edge Input', detail: 'CLI, Voice Stream, or Pi Kiosk' },
      {
        label: 'FastAPI & Whisper',
        detail: 'Low-Latency Audio & Context',
      },
      {
        label: 'Ollama / Groq Inference',
        detail: 'Local & Cloud Model Routing',
      },
      { label: 'Automated Action', detail: 'Code Edits, Speech, or n8n Sync' },
    ],
    metrics: [
      { value: 'Open Source', label: 'CLI & Automation Tools' },
      { value: 'Edge + Cloud', label: 'Ollama & Groq Stack' },
    ],
    githubUrl: 'https://github.com/akhilreddy59',
    marginNote: 'SYSTEMS & TOOLING • 2026',
  },
];

function buildChapterLinks(ch: ProjectSpread): ProjectLink[] {
  const links: ProjectLink[] = [];
  if (ch.liveUrl) {
    links.push({
      label:
        ch.id === 'ourletters-ourlinks' ? 'LAUNCH OURLETTERS ↗' : 'LIVE APP ↗',
      url: ch.liveUrl,
      kind: 'live',
    });
  }
  if (ch.secondaryLiveUrl) {
    links.push({
      label: ch.secondaryLiveLabel ?? 'LIVE APP II ↗',
      url: ch.secondaryLiveUrl,
      kind: 'live',
    });
  }
  if (ch.githubUrl) {
    links.push({
      label: 'SOURCE CODE ↗',
      url: ch.githubUrl,
      kind: 'github',
    });
  }
  return links;
}

const chapterSpreads: BookSpread[] = BOOK_CHAPTERS.map((ch, idx) => ({
  id: ch.id,
  chapterCode: `0${idx + 1}`,
  shortTitle: ch.title,
  left: {
    pageNumber: ch.folioLeft,
    runningHeader: 'AKHIL REDDY',
    chapterLabel: ch.chapterLabel,
    title: ch.title,
    subtitle: ch.subtitle,
    marginalia: ch.marginNote,
    kind: 'project-chapter',
    narrative: ch.narrative,
    architecturePoints: ch.architecturePoints,
  },
  right: {
    pageNumber: ch.folioRight,
    runningHeader: `CH. 0${idx + 1} · ${ch.title.toUpperCase()}`,
    marginalia: ch.marginNote,
    kind: 'project-blueprint',
    title: 'Architecture Blueprint',
    caption: 'End-to-end system topology, production metrics, and deployment links.',
    diagramNodes: ch.diagramNodes,
    metrics: ch.metrics,
    stack: ch.stack,
    links: buildChapterLinks(ch),
  },
}));

export const BOOK_SPREADS: BookSpread[] = [
  // Spread 0: Preface & Interactive Table of Contents (pp. i - ii)
  {
    id: 'preface-contents',
    chapterCode: '00',
    shortTitle: 'Preface & Contents',
    left: {
      pageNumber: 'i',
      runningHeader: 'AKHIL REDDY',
      chapterLabel: 'FRONTISPIECE • PREFACE',
      title: 'Preface',
      subtitle: `${PROFILE_INFO.fullName} — ${PROFILE_INFO.role}`,
      marginalia: 'EDITION MMXXVI · SPSU & HYDERABAD',
      kind: 'preface',
      bioLines: [
        'I engineer ephemeral privacy systems, distributed backend pipelines, full-stack web platforms, and applied AI agents designed for speed and clarity.',
        'From reconciling 600,000+ enterprise workforce records at Larsen & Toubro to shipping zero-leak cryptographic web applications on Vercel, every system is built end-to-end from schema to surface.',
      ],
      education: PROFILE_INFO.education,
      experience: PROFILE_INFO.experience,
      location: PROFILE_INFO.location,
      signatureText: 'Akhil Reddy — 2026',
    },
    right: {
      pageNumber: 'ii',
      runningHeader: 'TABLE OF CONTENTS',
      marginalia: 'CLICK ANY ROW TO FLIP TO CHAPTER',
      kind: 'toc',
      title: 'Contents',
      caption:
        'Five chapters of production engineering, followed by the technical arsenal and colophon.',
      tocEntries: [
        {
          spreadIndex: 1,
          chapterNumber: 'I',
          title: 'OurLetters & OurLinks',
          subtitle: 'Ephemeral wax-seal letters & self-destructing URLs',
          pageRange: 'pp. 01–02',
        },
        {
          spreadIndex: 2,
          chapterNumber: 'II',
          title: 'Workforce Analytics & Enterprise RAG',
          subtitle: 'L&T Digital TI • 600K+ records & 13-table tender SQL',
          pageRange: 'pp. 03–04',
        },
        {
          spreadIndex: 3,
          chapterNumber: 'III',
          title: 'Decidr & UX Archeologist',
          subtitle: 'Gemini multimodal bug-video diagnosis & 3D spatial AI',
          pageRange: 'pp. 05–06',
        },
        {
          spreadIndex: 4,
          chapterNumber: 'IV',
          title: 'MentorAid & NotesNest',
          subtitle: 'Multi-role RBAC analytics SaaS & indexed academic hub',
          pageRange: 'pp. 07–08',
        },
        {
          spreadIndex: 5,
          chapterNumber: 'V',
          title: 'Ollama Editor, Voice Agent & Kiosk',
          subtitle: 'Local-first developer CLI, Groq Whisper & Pi assistant',
          pageRange: 'pp. 09–10',
        },
        {
          spreadIndex: 6,
          chapterNumber: 'VI',
          title: 'Technical Arsenal & Credentials',
          subtitle: 'Languages, cloud infrastructure & Microsoft/GCP honors',
          pageRange: 'pp. 11–12',
        },
        {
          spreadIndex: 7,
          chapterNumber: 'VII',
          title: 'Colophon & Contact',
          subtitle: 'Availability, 1-click email, social links & CV PDF',
          pageRange: 'pp. 13–14',
        },
      ],
    },
  },
  // Spreads 1..5: Chapters I..V (pp. 01 - 10)
  ...chapterSpreads,
  // Spread 6: Technical Arsenal & Credentials (pp. 11 - 12)
  {
    id: 'arsenal-credentials',
    chapterCode: '06',
    shortTitle: 'Arsenal & Credentials',
    left: {
      pageNumber: '11',
      runningHeader: 'AKHIL REDDY',
      chapterLabel: 'CHAPTER VI • TECHNICAL ARSENAL',
      title: 'Engineering Stack',
      subtitle: 'Languages, Frameworks, Cloud Infrastructure & Data Stores',
      marginalia: 'PRODUCTION TOOLCHAIN · 2026',
      kind: 'arsenal-skills',
      skillGroups: [
        {
          category: 'Languages',
          items: ['Python', 'TypeScript', 'JavaScript', 'C++', 'SQL'],
        },
        {
          category: 'Frameworks',
          items: ['React', 'Next.js 15', 'Node.js', 'FastAPI', 'Django'],
        },
        {
          category: 'Cloud & DevOps',
          items: ['AWS', 'GCP', 'Docker', 'Kubernetes', 'GitHub Actions'],
        },
        {
          category: 'Databases',
          items: ['PostgreSQL', 'MongoDB', 'MS SQL', 'Supabase', 'ChromaDB'],
        },
      ],
    },
    right: {
      pageNumber: '12',
      runningHeader: 'CREDENTIALS & HONORS',
      marginalia: 'VERIFIED CERTIFICATIONS · SPSU',
      kind: 'credentials',
      title: 'Certifications & Honors',
      caption:
        'Cloud & data engineering credentials, hackathon placements, and technical leadership.',
      certifications: PROFILE_INFO.certifications,
    },
  },
  // Spread 7: Colophon & Contact (pp. 13 - 14)
  {
    id: 'colophon-contact',
    chapterCode: '07',
    shortTitle: 'Colophon & Contact',
    left: {
      pageNumber: '13',
      runningHeader: 'AKHIL REDDY',
      chapterLabel: 'CHAPTER VII • CORRESPONDENCE',
      title: "Let's Build Together",
      subtitle: 'Open for Software Engineering & AI/ML Roles',
      marginalia: 'HYDERABAD / UDAIPUR · INDIA',
      kind: 'colophon-contact',
      availability:
        'Open for Software Engineering & AI/ML Roles (Internships & Full-Time)',
      email: PROFILE_INFO.email,
      directLinks: [
        {
          label: 'GitHub',
          handle: 'github.com/akhilreddy59',
          url: PROFILE_INFO.links.github,
        },
        {
          label: 'LinkedIn',
          handle: 'linkedin.com/in/akhilkumarreddy09',
          url: PROFILE_INFO.links.linkedin,
        },
        {
          label: 'Salesforce Trailblazer',
          handle: 'salesforce.com/trailblazer/akhilreddy09',
          url: PROFILE_INFO.links.trailblazer,
        },
      ],
    },
    right: {
      pageNumber: '14',
      runningHeader: 'COLOPHON',
      marginalia: 'TYPESET IN PLAYFAIR, INTER & JETBRAINS MONO',
      kind: 'colophon-craft',
      title: 'The Colophon',
      caption: 'Production notes and downloadable Curriculum Vitae.',
      colophonParagraphs: [
        'This interactive monograph was crafted with Next.js 15, React Three Fiber, Three.js, procedural archival paper shaders, and Web Audio foley.',
        'Every page is typeset dynamically on high-DPI offscreen canvases pairing Playfair Display for editorial headings, Inter for body prose, and JetBrains Mono for technical specifications.',
      ],
      resumeUrl: PROFILE_INFO.links.resume,
      resumeLabel: 'Download Curriculum Vitae (PDF)',
      signOffQuote:
        'Software worth keeping is built with the same care as a bound book—every joint measured, every margin intentional.',
    },
  },
];

export const COMPARISON_ROWS = [
  {
    dimension: "Spoken interaction",
    leetcode: "No",
    peer: "Yes (human)",
    expert: "Yes (human)",
    consumerAi: "Varies by product",
    generalAi: "Yes, unstructured",
    placementprep: "Yes, structured voice + captions",
  },
  {
    dimension: "Adaptive follow-up questions",
    leetcode: "No",
    peer: "Yes (human)",
    expert: "Yes (human)",
    consumerAi: "Often",
    generalAi: "Yes",
    placementprep: "Yes, with topic & difficulty control",
  },
  {
    dimension: "Fixed scoring rubric",
    leetcode: "Test cases only",
    peer: "Rarely",
    expert: "Yes (human)",
    consumerAi: "Varies",
    generalAi: "No",
    placementprep: "Yes, schema-validated 0–10 scores",
  },
  {
    dimension: "Resume-aware questions",
    leetcode: "No",
    peer: "No",
    expert: "Manual",
    consumerAi: "Often",
    generalAi: "Manual paste",
    placementprep: "PDF, DOCX & OCR image parsing",
  },
  {
    dimension: "Technical domain tracks",
    leetcode: "Coding only",
    peer: "Limited",
    expert: "Yes",
    consumerAi: "Limited",
    generalAi: "On request",
    placementprep: "9 built-in CS & HR tracks",
  },
  {
    dimension: "Integrity / focus logging",
    leetcode: "Some",
    peer: "No",
    expert: "No",
    consumerAi: "Rare",
    generalAi: "No",
    placementprep: "Tab-switch, blur & paste summary",
  },
  {
    dimension: "Cost per session",
    leetcode: "Subscription",
    peer: "Free or low",
    expert: "High ($$–$$$)",
    consumerAi: "Subscription",
    generalAi: "Subscription",
    placementprep: "Free for students (<$0.011 measured compute)",
  },
  {
    dimension: "Availability",
    leetcode: "24/7",
    peer: "Scheduled",
    expert: "Booked",
    consumerAi: "24/7",
    generalAi: "24/7",
    placementprep: "24/7 zero-install browser",
  },
  {
    dimension: "Text-only accessibility mode",
    leetcode: "n/a",
    peer: "No",
    expert: "No",
    consumerAi: "Varies",
    generalAi: "Yes",
    placementprep: "Yes (WCAG 2.1 AA target)",
  },
] as const;

export const RUBRIC_DIMENSIONS = [
  {
    name: "Technical Accuracy",
    hrVariant: "STAR Structure (for HR Track)",
    scale: "0 – 10",
    weight: "Core Factual & Conceptual Correctness",
    description:
      "Evaluates whether core definitions, algorithmic complexity, protocols, or security mechanisms are factually sound without conceptual misconceptions. On the HR track, this dimension grades adherence to Situation, Task, Action, and Result.",
    anchors: {
      low: "0–3: Major conceptual errors, guessed definitions, or off-topic answer lacking core principles.",
      medium: "4–7: Fundamentally correct concept with minor imprecisions, missing edge cases, or partial STAR elements.",
      high: "8–10: Accurate, crisp explanation with precise terminology, correct complexity/protocol details, or complete quantified STAR arc.",
    },
  },
  {
    name: "Depth & Trade-Off Reasoning",
    hrVariant: "Ownership & Reflection (for HR Track)",
    scale: "0 – 10",
    weight: "Engineering Judgment & Follow-Up Handling",
    description:
      "Measures whether the candidate goes beyond textbook definitions to justify engineering trade-offs, handle edge cases, and respond thoughtfully to adaptive follow-up probing.",
    anchors: {
      low: "0–3: Surface-level one-liner; cannot justify why an approach works or breaks under constraints.",
      medium: "4–7: Mentions one trade-off or example, handles basic follow-up with moderate detail.",
      high: "8–10: Compares alternatives clearly (e.g., time vs space, consistency vs latency, security vs UX) and handles probing with poise.",
    },
  },
  {
    name: "Communication Structure",
    hrVariant: "Clarity, Pacing & Conciseness",
    scale: "0 – 10",
    weight: "Spoken Delivery & Logical Flow",
    description:
      "Assesses how cleanly the answer is organized aloud: clear framing, logical progression, minimal rambling, and explicit signposting that makes it easy for an interviewer to follow.",
    anchors: {
      low: "0–3: Disorganized, repetitive, or overly fragmented without a clear conclusion.",
      medium: "4–7: Understandable flow with minor detours or slightly rushed wrap-up.",
      high: "8–10: Structured top-down delivery (headline -> reasoning -> example -> trade-off) with confident, concise phrasing.",
    },
  },
] as const;

export const TECH_STACK = [
  {
    layer: "Public SEO Website (placementprepind.online)",
    choice: "Next.js 15 Static Site Generation (SSG)",
    why: "Pre-renders semantic HTML, per-page metadata, sitemap.xml, and JSON-LD structured data for full Googlebot crawlability and high Core Web Vitals — solving the SPA SEO trade-off noted in Milestone-1.",
  },
  {
    layer: "Live Interview App",
    choice: "React 19 + Vite SPA",
    why: "Fast builds and reactive single-page architecture tailored to continuous live voice capture, audio playback, and interactive diagnostic reports.",
  },
  {
    layer: "Application Backend",
    choice: "Node.js + Express 5",
    why: "Unified JavaScript/TypeScript stack with non-blocking I/O for concurrent LLM and TTS calls, protected by bcrypt, JWT HttpOnly cookies, CSRF guard, Helmet, and rate limits.",
  },
  {
    layer: "Database",
    choice: "MongoDB + Mongoose",
    why: "Fits nested interview documents (questions, answers, rubric sub-scores, transcripts, focus events) naturally, enforced via strict Mongoose schema validation.",
  },
  {
    layer: "LLM Inference",
    choice: "Hosted LLM API via a Next.js server route",
    why: "The question and answer transcript are sent server-side to the configured AI provider for accuracy, depth, clarity, feedback, and a follow-up. The API key stays in server environment variables; keyword scoring is the labelled fallback.",
  },
  {
    layer: "Voice Synthesis & Capture",
    choice: "MediaRecorder + server speech-to-text, browser recognition as fallback",
    why: "Answers are recorded in the browser (including iPhone) and transcribed by a server-side speech-to-text model; audio is never stored by PlacementPrep. Browser speech recognition (en-IN) is the fallback.",
  },
  {
    layer: "Resume Parsing & OCR",
    choice: "pdf-parse, mammoth, Tesseract.js",
    why: "Parses PDF, DOCX, and scanned image resumes directly in backend memory without per-document cloud AI fees or writing raw files to disk.",
  },
] as const;

export const DATA_FLOW_TABLE = [
  {
    data: "Microphone audio",
    whereItGoes: "Recorded in your browser, then sent through our server to our AI provider for transcription (max 2 minutes). If that is unavailable, browser speech recognition may send audio to the browser vendor's speech service",
    storedByUs: "No — zero audio is ever stored by PlacementPrep",
  },
  {
    data: "Transcript text",
    whereItGoes: "When you tap Evaluate, the question and answer transcript are sent through our server to our AI provider for scoring. If AI scoring is unavailable, keyword scoring runs in your browser instead.",
    storedByUs: "Not stored by PlacementPrep; the AI provider processes it under its own policy. Practice progress stays in your browser",
  },
  {
    data: "Resume files",
    whereItGoes: "Parsed in backend server memory; extracted text sent to LLM to generate project-specific questions",
    storedByUs: "Raw file is never written to disk; extracted text (max 20,000 chars) & skills profile stored in user account",
  },
  {
    data: "Webcam preview",
    whereItGoes: "Rendered strictly locally inside the user's browser",
    storedByUs: "No — never recorded or transmitted over the network",
  },
  {
    data: "Focus & integrity events",
    whereItGoes: "Tab switch, window blur, and paste timestamps sent to backend",
    storedByUs: "Yes, stored as informational (non-punitive) session metadata",
  },
] as const;

export const SDG_ALIGNMENT = [
  {
    sdg: "SDG 4 — Target 4.4",
    title: "Skills Relevant for Employment",
    contribution:
      "Converts theoretical CS knowledge (DSA, OS, DBMS, Networks, Web, Security) into spoken, interview-ready competence backed by rubric diagnostics pointing to exact conceptual gaps.",
    evidence: "Pre/post rubric score gains measured across sessions in the Milestone-4 user study.",
  },
  {
    sdg: "SDG 8 — Target 8.6",
    title: "Decent Work & Youth Employment",
    contribution:
      "Helps graduates clear campus hiring screens by lowering interview anxiety through repeatable, low-stakes spoken mock rehearsals available 24/7.",
    evidence: "Pre/post participant self-reported interview confidence surveys.",
  },
  {
    sdg: "SDG 10 — Target 10.2",
    title: "Social & Economic Inclusion",
    contribution:
      "Replaces expensive expert coaching ($50–$200/session) with a zero-install browser tool that runs on low-end devices and includes full typed-answer accessibility mode.",
    evidence: "Zero-install mobile browser compatibility matrix and text-mode completion rate.",
  },
] as const;

export const ROADMAP_MILESTONES = [
  {
    milestone: "Milestone-1",
    date: "18 Oct 2026",
    status: "Completed",
    deliverables:
      "Project proposal, requirements & MoSCoW specification, competitive gap analysis, feasibility & 10-item risk register, and working live prototype.",
  },
  {
    milestone: "Milestone-2",
    date: "Dec 2026",
    status: "In Progress",
    deliverables:
      "Student requirements survey, hardened mobile speech continuity, OCR & TTS pipelines, published Rubric v1 with 30-answer human-rater calibration set (target r ≥ 0.7), and latency/cost instrumentation.",
  },
  {
    milestone: "Milestone-3",
    date: "Feb 2027",
    status: "Planned",
    deliverables:
      "Isolated code sandbox (or documented scope checkpoint), cohort analytics dashboard, expanded proctoring telemetry, and closed pilot beta.",
  },
  {
    milestone: "Milestone-4",
    date: "Apr – May 2027",
    status: "Planned",
    deliverables:
      "OWASP Top 10 security & WCAG 2.1 AA accessibility review, 15+ participant pilot learning-benefit study (SUS ≥ 68), final defence, and public deployment.",
  },
] as const;

export const HOME_FAQS = [
  {
    question: "What is PlacementPrep India?",
    answer:
      "PlacementPrep India (placementprepind.online) is the public placement-preparation hub and SEO portal — an voice-based mock interview and rubric-driven assessment platform developed as a B.Tech CSE final-year capstone project for Indian campus placements.",
  },
  {
    question: "Is PlacementPrep India free for Indian college students?",
    answer:
      "Yes. PlacementPrep runs directly in your browser with no account and no paywall, so spoken practice is free and available 24/7.",
  },
  {
    question: "Can I practice mock interviews without a microphone or on a mobile browser?",
    answer:
      "Yes. Both the interactive simulator here and the full platform support continuous browser speech recognition (Chrome & Safari on desktop/mobile) plus a full keyboard-only typed-answer mode targeting WCAG 2.1 Level AA accessibility.",
  },
  {
    question: "How does resume-aware mock interviewing work, and is my resume stored safely?",
    answer:
      "PlacementPrep parses PDF, DOCX, and scanned image resumes directly in server memory without ever writing your raw file to disk. Extracted skills are shown to you for confirmation before generating project-specific follow-up questions, aligned with India's DPDP Act 2023 principles.",
  },
  {
    question: "How does the 0–10 scoring rubric evaluate my answers?",
    answer:
      "Every answer receives sub-scores from 0 to 10 across Technical Accuracy (or STAR Structure for HR), Depth & Trade-Off Reasoning, and Communication Structure — along with strengths, weaknesses, suggested practice topics, and a full transcript.",
  },
  {
    question: "Does PlacementPrep record my microphone audio or webcam video?",
    answer:
      "No. Recorded audio is sent to our AI provider only to transcribe it and is never stored by PlacementPrep. The optional webcam preview runs strictly locally in your browser and is never recorded or transmitted.",
  },
] as const;

import portrait from "./assets/portrait.jpg";
import resume from "./assets/Indrasena_Reddy_Resume.pdf";

export const profile = {
  name: "Indra Sena Reddy",
  fullName: "Balapanuru Indra Sena Reddy",
  role: "Python Full Stack Developer",
  focus: "Backend & Cloud",
  location: "Bengaluru, India",
  email: "indrasenareddy279@gmail.com",
  phone: "+91 63013 20414",
  whatsapp: "https://wa.me/916301320414",
  github: "https://github.com/indrareddy93",
  linkedin: "https://www.linkedin.com/in/balapanuru-indrasena/",
  substack: "https://indrasenareddy1.substack.com/",
  availability: "Open to full-time roles and freelance work",
  portrait,
  resume,
};

export const facts = [
  { value: "4+", label: "live products I own on AWS" },
  { value: "~8M", label: "records a month through my pipeline" },
  { value: "500+", label: "concurrent users on TrueRead" },
  { value: "5M+", label: "meter images reviewed in our tools" },
];

export type Job = {
  role: string;
  company: string;
  note: string;
  path: { title: string; date: string }[];
  location: string;
  period: string;
  points: string[];
  stack: string[];
};

export const jobs: Job[] = [
  {
    role: "Senior Software Engineer",
    company: "Sujanix Private Limited",
    note: "Joined as an intern in Aug 2024, engineer from Dec 2024, senior since Nov 2025.",
    path: [
      { title: "Intern", date: "Aug 2024" },
      { title: "Software Engineer", date: "Dec 2024" },
      { title: "Senior Software Engineer", date: "Nov 2025" },
    ],
    location: "Bengaluru",
    period: "Aug 2024 – Present",
    points: [
      "I own the architecture and delivery of four live products on AWS. I scope requirements with stakeholders, make the API, schema and infrastructure calls, and I'm the escalation point when something breaks in production.",
      "Led the rebuild of TrueRead, the company's main platform: new schema, rewritten backend, new React frontend, and a phased migration onto the live system with no loss of service.",
      "Designed the ingestion pipeline (S3 event → SQS → Lambda) that handles about 8M records a month. I chose a queue over a synchronous flow so every record can be retried and replayed, not just processed quickly.",
      "Wrote the REST API conventions the team follows now: JWT auth, RBAC, pagination, and one shared validation and error format across our DRF and Flask services.",
      "Moved our deployments from manual setup to AWS SAM, and added CloudWatch alarms on queue depth, Lambda errors and DLQ growth so we hear about failures before users do.",
      "Tracked down a slowdown on a 17M-row PostgreSQL table during peak monthly billing (indexing plus a misconfigured connection pool) and fixed it without taking the system offline.",
      "Designed the VPC and NAT Gateway setup that lets Lambda reach an on-premises PostgreSQL 15 database over SSL through PgBouncer. The team hadn't done a hybrid setup like that before.",
      "Work with the PM, Android and QA teams on integration contracts, and push back when scope and deadlines don't line up.",
      "Mentor the junior engineers and interns, and onboard new people joining the TrueRead team.",
    ],
    stack: ["Python", "Django", "DRF", "Flask", "React", "PostgreSQL", "Lambda", "SQS", "AWS SAM"],
  },
];

export const education = {
  degree: "B.Tech, Computer Science and Engineering",
  school: "Sri Krishnadevaraya University College of Engineering and Technology",
  location: "Anantapur",
  period: "2020 – 2024",
};

export type Project = {
  name: string;
  period: string;
  context?: string;
  summary: string;
  /** Projects with highlights get a large card. */
  highlights?: string[];
  stack: string[];
  url?: string;
};

export const projects: Project[] = [
  {
    name: "TrueRead Analytics",
    period: "2025 – now",
    context: "Meter-reading analytics for electricity boards in Bihar & West Bengal",
    summary:
      "The company's main product. I led the redesign of the whole system, database, backend and frontend, and replaced the old synchronous ingest flow with an event-driven one.",
    highlights: [
      "New normalised schema (master, sub-detail and QC tables) with proper foreign keys, constraints and composite indexes. This ended the duplicate and inconsistent writes the old design kept producing.",
      "An S3 upload puts a message on SQS, and a Lambda consumer validates the JSON before anything touches the database. One payload is split across several tables in a single transaction, so a failure rolls back cleanly.",
      "Every payload ends up somewhere: a results bucket on success, or a failed bucket with the error reason attached. Visibility-timeout retries and a dead-letter queue cover the rest, so nothing gets lost silently.",
      "Rebuilt the Bihar frontend in React and Material UI, with role-based dashboards and live tracking of meter readers and supervisors in the field.",
      "Runs at 500+ concurrent users and 10M+ records a month. Materialized views and indexing cut query times on the 20M+ row tables by about 40%.",
    ],
    stack: ["Django", "DRF", "React", "PostgreSQL / Aurora", "Lambda", "SQS", "S3"],
    url: "https://www.trueread.net/",
  },
  {
    name: "Utinix AI",
    period: "In progress",
    context: "Private enterprise knowledge platform, built on RAG",
    summary:
      "Internal AI assistants need the right company documents to answer from, and only the ones the person asking is allowed to see. I'm building the backend and data platform that finds them, with PostgreSQL doing the storage, the search and the queueing.",
    highlights: [
      "Hybrid retrieval: vector search finds passages by meaning, full-text search catches exact terms, and Reciprocal Rank Fusion merges the two into one ranked list.",
      "Permission-aware search: PostgreSQL row-level security filters what each query can return, so access rules live in the database and not only in application code.",
      "Documents are ingested in the background, with Postgres as the job queue. Workers claim jobs with FOR UPDATE SKIP LOCKED, so two workers never hold the same one at once.",
      "Workers send heartbeats and failed jobs are retried. If a worker stops partway, its stale jobs are recovered and picked up again.",
    ],
    stack: ["FastAPI", "PostgreSQL", "pgvector", "Row-Level Security"],
  },
  {
    name: "TrueRead Supervisor",
    period: "2025 – now",
    context: "Backend for the field supervisors' mobile app",
    summary:
      "Supervisors use the app to see where each meter reader is, which route they're on and how far they've got against the day's target. They can also check a reading on the spot, since each one comes with the meter photo, past consumption and the consumer's record. Server-side rules flag suspicious readings (sudden jumps, repeated values, readings taken off-route) and put them in a review queue. Field connectivity is patchy, so payloads are kept small, lists are paginated, and images load straight from S3 through pre-signed URLs.",
    stack: ["DRF", "PostgreSQL", "AWS", "React"],
  },
  {
    name: "Image Review & Data Quality",
    period: "2025 – now",
    context: "Internal tooling for the operations team",
    summary:
      "Five-plus React dashboards where reviewers check meter images and record a verdict for each one. Each tool is built around its own review task instead of one generic screen, so people spend their time judging records rather than clicking around. It has processed over 50 lakh (5M+) images. Image metadata and pre-signed URLs are cached on the server and the browser prefetches the next few images, so moving to the next record feels instant. Every decision goes back to PostgreSQL in batches with a full audit trail.",
    stack: ["DRF", "Flask", "React", "PostgreSQL", "Redis", "S3"],
  },
  {
    name: "Teamxel",
    period: "2025 – now",
    context: "Project and task tracking",
    summary:
      "Agile boards, task assignment and performance tracking for internal engineering teams. I built the Flask APIs with role-based access and the React screens on top. Later I extended it for the Odisha meter-reading programme with live tracking of readers and supervisors and an attendance module.",
    stack: ["Flask", "React", "PostgreSQL", "AWS"],
    url: "https://pmp.teamxel.com/",
  },
  {
    name: "Crux Unified Endpoint Management",
    period: "Dec 2024 – Feb 2025",
    context: "Chrome OS device management",
    summary:
      "Policy management for 1,000+ Chrome OS devices. I worked on both the Flask backend and the React admin UI. Automating Google account creation and policy assignment through the Admin SDK cut setup from about 10 minutes per device to under 2. I also added token handling and retries around the Google APIs, so one failed call doesn't sink a whole bulk push.",
    stack: ["Flask", "React", "PostgreSQL", "Google Admin SDK"],
    url: "https://dev.cruxuem.com/",
  },
];

// Smaller pieces of work that don't need a full write-up.
export const otherWork = [
  {
    name: "Quality Check Management System",
    note: "Offline-first inspection PWA for WBSEDCL field staff, with sync and defect dashboards.",
  },
  {
    name: "DocuNexus",
    note: "Multi-tenant document Q&A on FastAPI, pgvector and LangChain, with answers streamed over SSE.",
  },
  {
    name: "Bill Delivery Management",
    note: "FastAPI and JWT backend for an Android bill-delivery app; materialized views cut dashboard load times by about 85%.",
  },
];

export const skills = [
  { group: "Languages", items: ["Python", "JavaScript", "SQL", "HTML", "CSS"] },
  {
    group: "Backend",
    items: [
      "Django",
      "Django REST Framework",
      "Flask",
      "FastAPI",
      "REST API design",
      "JWT / OAuth",
      "RBAC",
      "Pydantic",
      "Celery",
      "Event-driven design",
    ],
  },
  {
    group: "Data",
    items: [
      "PostgreSQL",
      "Schema design",
      "Query tuning & indexing",
      "Materialized views",
      "Transactions & idempotency",
      "PgBouncer",
      "pgvector & hybrid search",
      "Redis",
    ],
  },
  {
    group: "AWS",
    items: [
      "Lambda",
      "SQS & DLQs",
      "S3 events",
      "API Gateway",
      "EC2",
      "ECR",
      "RDS / Aurora",
      "Amplify",
      "CloudWatch",
      "VPC / NAT",
      "SAM",
    ],
  },
  { group: "Frontend", items: ["React", "Hooks", "Context API", "Axios", "Material UI", "WebSockets"] },
  {
    group: "Tooling",
    items: ["Docker", "GitHub Actions", "Nginx", "Gunicorn", "Pytest", "Postman", "Git", "Linux"],
  },
];

export const principles = [
  {
    title: "Understand it before rewriting it",
    body: "Most of what I work on already has real users on it. The TrueRead rebuild went onto the live system in phases, with a migration plan, so people kept working the whole time.",
  },
  {
    title: "Make failure boring",
    body: "I'd rather a system fail loudly and recoverably than quietly. That's why every payload in our pipeline ends in either a results bucket or a failed bucket, and the alarms fire on queue depth before anyone files a ticket.",
  },
  {
    title: "Measure, then fix",
    body: "The 17M-row slowdown wasn't solved with a bigger instance. It took reading query plans, fixing the indexing and correcting the connection pool. I look at the numbers first.",
  },
];

export const freelance = {
  intro:
    "Alongside my full-time role I take on a small number of freelance projects, usually backend or full stack work where reliability matters more than flash.",
  offers: [
    {
      title: "APIs & backends",
      body: "Django, DRF, Flask or FastAPI services with auth, roles, validation and tests, written so the next developer can pick them up.",
    },
    {
      title: "AWS serverless & pipelines",
      body: "Lambda, SQS and S3-event pipelines that retry and recover properly, deployed with SAM and watched by CloudWatch alarms.",
    },
    {
      title: "PostgreSQL performance",
      body: "Slow queries, missing indexes, connection limits, reports that time out. I find the cause and fix it without downtime.",
    },
    {
      title: "Dashboards & internal tools",
      body: "React admin panels and review tools shaped around how your team actually works.",
    },
  ],
  terms: "Remote · fixed scope or hourly · reply within a day",
};

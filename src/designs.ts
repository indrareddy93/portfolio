import type { System } from "./systems";

// Write-ups from my "System Design, Built for Real" series on Substack, plus a
// couple of standalone designs. Each one has a diagram the page renders as SVG.

export type Design = {
  slug: string;
  series?: number;
  title: string;
  summary: string;
  date: string; // ISO
  minutes: number;
  url: string;
  tags: string[];
  pitfalls: string[];
  rule: string;
  question?: string;
  system: System;
};

const substack = "https://indrasenareddy1.substack.com/p/";

export const designs: Design[] = [
  {
    slug: "tatkal-booking",
    series: 1,
    title: "10 AM, 500 Seats, 1 Lakh Clicks",
    summary: "A Tatkal-style ticket booking system where no seat is ever sold twice.",
    date: "2026-11-02",
    minutes: 5,
    url: `${substack}10-am-500-seats-1-lakh-clicks`,
    tags: ["PostgreSQL", "Redis", "FastAPI", "Concurrency"],
    pitfalls: [
      "Read a free seat, then update it: two users read the same seat and both book it.",
      "Add FOR UPDATE: now a lakh requests queue up behind one row.",
      "Book before payment: abandoned payments lock seats forever.",
    ],
    rule: "Redis queues users. Only PostgreSQL decides who gets a seat.",
    question: "How would you add a waitlist to this design?",
    system: {
      id: "tatkal",
      tab: "Seat booking",
      project: "Built for Real #1",
      nodes: [
        { id: "users", label: "1 lakh users", service: "10 AM rush", kind: "client", pos: [-6.2, 0] },
        { id: "room", label: "Waiting room", service: "Redis queue", kind: "queue", pos: [-3, 0] },
        { id: "api", label: "Booking API", service: "FastAPI", kind: "compute", pos: [0.2, 0] },
        { id: "pg", label: "Seats", service: "PostgreSQL", kind: "database", pos: [3.6, -1.7] },
        { id: "pay", label: "Payment gateway", service: "Idempotent", kind: "network", pos: [3.6, 1.7] },
        { id: "expiry", label: "Hold expiry", service: "Background job", kind: "compute", pos: [0.2, 3.4] },
      ],
      edges: [
        { from: "users", to: "room" },
        { from: "room", to: "api", label: "batches" },
        { from: "api", to: "pg", label: "SKIP LOCKED" },
        { from: "api", to: "pay" },
        { from: "expiry", to: "pg" },
      ],
      steps: [
        {
          title: "Waiting room",
          body: "The crowd waits in a Redis queue (“you are #8,421”), not in the database.",
          nodes: ["users", "room"],
        },
        {
          title: "Admit in batches",
          body: "Users are let through to the booking API in steady batches that PostgreSQL can actually handle.",
          nodes: ["room", "api"],
        },
        {
          title: "SKIP LOCKED",
          body: "FOR UPDATE SKIP LOCKED lets parallel requests skip seats another transaction holds and take different ones. No single line, no double booking.",
          nodes: ["api", "pg"],
        },
        {
          title: "Hold, then pay",
          body: "Seats are held for 5 minutes while the user pays, and the payment carries an idempotency key.",
          nodes: ["api", "pay"],
        },
        {
          title: "Confirm or release",
          body: "Confirm only succeeds if the hold is still valid. Expired holds go back on sale, and a late payment is refunded automatically.",
          nodes: ["expiry", "pg"],
        },
      ],
    },
  },
  {
    slug: "otp-rate-limit",
    series: 2,
    title: "Your OTP Endpoint Is a Free SMS Gun",
    summary:
      "Rate limiting a login API with a Redis token bucket, one atomic Lua script, and per-phone plus per-IP limits.",
    date: "2026-11-03",
    minutes: 8,
    url: `${substack}your-otp-endpoint-is-a-free-sms-gun`,
    tags: ["Redis", "Lua", "FastAPI", "API security"],
    pitfalls: [
      "A counter in the database: the login DB does the most work for the worst traffic.",
      "An in-memory counter: four servers quietly turn “5 per hour” into 20.",
      "Redis INCR + EXPIRE: ten OTPs in one second at the window edge.",
    ],
    rule: "The SMS provider is never the rate limiter. By the time it says no, you've already paid.",
    question:
      "An attacker uses 10,000 IPs and 10,000 numbers, one OTP each, so every limit passes. How do you catch it?",
    system: {
      id: "otp",
      tab: "OTP limits",
      project: "Built for Real #2",
      nodes: [
        { id: "caller", label: "Caller", service: "No password needed", kind: "client", pos: [-5.4, 0] },
        { id: "api", label: "OTP API", service: "FastAPI", kind: "compute", pos: [-1.6, 0] },
        { id: "redis", label: "Token buckets", service: "Redis + Lua", kind: "cache", pos: [2.4, -1.7] },
        { id: "sms", label: "SMS provider", service: "Costs per message", kind: "network", pos: [2.4, 1.7] },
        {
          id: "blocked",
          label: "429",
          service: "Retry-After",
          kind: "network",
          pos: [-1.6, 3.4],
          tone: "error",
        },
      ],
      edges: [
        { from: "caller", to: "api" },
        { from: "api", to: "redis", label: "one Lua call" },
        { from: "api", to: "blocked", tone: "error" },
        { from: "api", to: "sms" },
      ],
      steps: [
        {
          title: "Anyone can call it",
          body: "POST /auth/otp/send needs no password, and every call costs you an SMS.",
          nodes: ["caller", "api"],
        },
        {
          title: "Check every bucket",
          body: "One atomic Lua script refills, checks and spends the per-phone (1 per 30 s, 5 per hour) and per-IP (20 per hour) buckets. A request spends from all of them or none.",
          nodes: ["api", "redis"],
        },
        {
          title: "Say no early",
          body: "A caller over any limit gets 429 with Retry-After, and nothing reaches the SMS provider.",
          nodes: ["api", "blocked"],
        },
        {
          title: "Send last",
          body: "Only a request that passed every bucket actually triggers an SMS.",
          nodes: ["api", "sms"],
        },
      ],
    },
  },
  {
    slug: "menu-cache",
    series: 3,
    title: "Read 10 Lakh Times, Changed Twice a Day",
    summary:
      "Caching a food-delivery menu API with Redis cache-aside, TTLs with jitter, stampede protection and invalidation on update.",
    date: "2026-11-04",
    minutes: 8,
    url: `${substack}read-10-lakh-times-changed-twice`,
    tags: ["Redis", "Caching", "PostgreSQL", "FastAPI"],
    pitfalls: [
      "No cache: the database melts exactly when people are hungriest.",
      "A long TTL and no invalidation: a sold-out biryani stays orderable for an hour.",
      "One TTL for every key: a hot key expires, 5,000 requests miss at once, and the DB falls over.",
    ],
    rule: "Stale is fine for browsing, never for money. Checkout re-reads price and stock from PostgreSQL.",
    question:
      "A famous cricketer posts about one small restaurant and its menu gets 100× the traffic. Even the Redis node holding that key is overloaded. How do you handle a hot key?",
    system: {
      id: "menu",
      tab: "Menu cache",
      project: "Built for Real #3",
      nodes: [
        { id: "app", label: "Hungry users", service: "1 PM rush", kind: "client", pos: [-5.6, 0] },
        { id: "api", label: "Menu API", service: "FastAPI", kind: "compute", pos: [-2, 0] },
        { id: "redis", label: "Menu cache", service: "Redis", kind: "cache", pos: [1.9, -1.7] },
        { id: "pg", label: "Menus", service: "PostgreSQL", kind: "database", pos: [1.9, 1.7] },
        { id: "owner", label: "Restaurant", service: "Edits the menu", kind: "client", pos: [5.6, 1.7] },
      ],
      edges: [
        { from: "app", to: "api" },
        { from: "api", to: "redis" },
        { from: "api", to: "pg", label: "on a miss" },
        { from: "owner", to: "pg" },
        { from: "pg", to: "redis", label: "DEL key" },
      ],
      steps: [
        {
          title: "Cache-aside",
          body: "Every request reads Redis first. Only a miss builds the menu from PostgreSQL and fills the cache.",
          nodes: ["app", "api", "redis"],
        },
        {
          title: "Single flight",
          body: "On a miss, one request takes a short Redis lock and rebuilds. The rest wait about 50 ms and read the fresh copy, so 5,000 misses become one query.",
          nodes: ["api", "pg"],
        },
        {
          title: "Soft TTL + jitter",
          body: "Cached menus are refreshed in the background after 5 minutes, with 0–60 s of random jitter so keys never all expire together.",
          nodes: ["api", "redis"],
        },
        {
          title: "Delete on update",
          body: "When the owner edits the menu, the change commits in PostgreSQL and the key is deleted, then deleted again 2 s later to catch a racing reader.",
          nodes: ["owner", "pg", "redis"],
        },
      ],
    },
  },
  {
    slug: "payment-idempotency",
    series: 4,
    title: "Tapped Pay Twice, Charged Once",
    summary:
      "A payment API that never charges twice, using idempotency keys, PostgreSQL unique constraints and safe retries.",
    date: "2026-11-05",
    minutes: 7,
    url: `${substack}tapped-pay-twice-charged-once`,
    tags: ["PostgreSQL", "Payments", "FastAPI", "Idempotency"],
    pitfalls: [
      "Disable the Pay button: does nothing for network retries.",
      "Check, then charge: two requests 5 ms apart both see “no payment yet”.",
      "A Redis lock: once it's released, the next request has no record of the result and charges again.",
    ],
    rule: "When in doubt, ask the gateway. Never charge again.",
    question:
      "The gateway charged the customer, the webhook never arrived, and the app crashed. The order is stuck in “pending”. How would you reconcile it?",
    system: {
      id: "payments",
      tab: "Payments",
      project: "Built for Real #4",
      nodes: [
        { id: "app", label: "Checkout", service: "Weak 4G, retries", kind: "client", pos: [-5.6, 0] },
        { id: "api", label: "Payment API", service: "FastAPI", kind: "compute", pos: [-2, 0] },
        { id: "pg", label: "Idempotency keys", service: "PostgreSQL", kind: "database", pos: [1.9, -1.7] },
        { id: "gateway", label: "Payment gateway", service: "Charges money", kind: "network", pos: [1.9, 1.7] },
        { id: "recovery", label: "Recovery job", service: "After a crash", kind: "compute", pos: [5.6, 1.7] },
      ],
      edges: [
        { from: "app", to: "api", label: "Idempotency-Key" },
        { from: "api", to: "pg", label: "ON CONFLICT" },
        { from: "api", to: "gateway" },
        { from: "recovery", to: "gateway", label: "status?" },
      ],
      steps: [
        {
          title: "One key per checkout",
          body: "The app sends one UUID per checkout, not per tap, in an Idempotency-Key header. Every retry carries the same key.",
          nodes: ["app", "api"],
        },
        {
          title: "Claim it",
          body: "INSERT … ON CONFLICT DO NOTHING on (user_id, key). Exactly one request wins, even in the same millisecond. A partial unique index allows only one live payment per order.",
          nodes: ["api", "pg"],
        },
        {
          title: "Charge once, replay after",
          body: "The winner charges and stores the response. A retry of a finished key gets the same response; one still in progress gets 409 with Retry-After.",
          nodes: ["api", "gateway"],
        },
        {
          title: "Recover, don't retry",
          body: "If the server crashed after charging, a recovery job asks the gateway for the status. It never charges again.",
          nodes: ["recovery", "gateway"],
        },
      ],
    },
  },
  {
    slug: "rag-on-postgres",
    title: "You Don't Need a Vector Database",
    summary: "Production RAG on one PostgreSQL: pgvector, full-text search and FastAPI.",
    date: "2026-11-02",
    minutes: 5,
    url: `${substack}you-dont-need-a-vector-database`,
    tags: ["RAG", "pgvector", "PostgreSQL", "Celery"],
    pitfalls: [
      "The usual tutorial stack is four systems: an app DB, a vector DB, a search engine and a queue.",
      "That's four things to run, secure, pay for and keep in sync.",
      "And a model that always answers will happily guess when retrieval finds nothing useful.",
    ],
    rule: "When do you need a dedicated vector DB? When you've measured that you do, not before.",
    system: {
      id: "rag",
      tab: "RAG",
      project: "Standalone design",
      nodes: [
        { id: "user", label: "Users", service: "Upload & ask", kind: "client", pos: [-6, 0] },
        { id: "api", label: "API", service: "FastAPI", kind: "compute", pos: [-2.8, 0] },
        { id: "s3", label: "Files", service: "Amazon S3", kind: "bucket", pos: [-2.8, 3.3] },
        { id: "queue", label: "Ingest queue", service: "Redis", kind: "queue", pos: [0.8, 1.7] },
        { id: "worker", label: "Worker", service: "Celery", kind: "compute", pos: [4.2, 1.7] },
        { id: "pg", label: "PostgreSQL", service: "pgvector + FTS", kind: "database", pos: [2.4, -1.8] },
      ],
      edges: [
        { from: "user", to: "api" },
        { from: "api", to: "s3" },
        { from: "api", to: "queue", label: "doc id" },
        { from: "queue", to: "worker" },
        { from: "worker", to: "pg", label: "one transaction" },
        { from: "api", to: "pg", label: "hybrid search" },
      ],
      steps: [
        {
          title: "Upload",
          body: "FastAPI saves the file to S3 and queues the document ID in Redis, so the upload returns straight away.",
          nodes: ["user", "api", "s3", "queue"],
        },
        {
          title: "Ingest",
          body: "A Celery worker chunks the text, embeds it in batches and writes everything in one transaction. Content hashes make retries safe.",
          nodes: ["queue", "worker", "pg"],
        },
        {
          title: "Search two ways",
          body: "Each question runs pgvector (HNSW) for meaning and full-text search (GIN) for exact terms like error codes, in one SQL query merged with Reciprocal Rank Fusion.",
          nodes: ["user", "api", "pg"],
        },
        {
          title: "Admit a miss",
          body: "If retrieval is weak, the API says “not found” instead of letting the LLM guess. Tenant filters inside the SQL keep permissions in the database.",
          nodes: ["api", "pg"],
        },
      ],
    },
  },
  {
    slug: "object-storage",
    title: "A Self-Hosted Object Storage Service",
    summary: "Reliable, secure image storage without a cloud bill, on infrastructure I already control.",
    date: "2026-07-14",
    minutes: 3,
    url: "https://www.linkedin.com/feed/update/urn:li:activity:7482719888059338752/",
    tags: ["FastAPI", "IIS", "Windows Server", "Pillow"],
    pitfalls: [
      "An upload interrupted halfway leaves a corrupted file behind.",
      "An executable renamed to .jpg sails through an extension check.",
      "A weekend script that accepts files isn't a production service.",
    ],
    rule: "Writing the upload API was the easy part. Designing for failure was the real work.",
    system: {
      id: "storage",
      tab: "Object storage",
      project: "Built and running",
      nodes: [
        { id: "client", label: "Apps", service: "Image uploads", kind: "client", pos: [-5.6, 0] },
        { id: "iis", label: "IIS", service: "Only public port", kind: "network", pos: [-2.2, 0] },
        { id: "api", label: "Storage API", service: "FastAPI", kind: "compute", pos: [1.2, 0] },
        { id: "disk", label: "Image store", service: "Atomic writes", kind: "bucket", pos: [4.6, -1.5] },
        { id: "backup", label: "Backups", service: "Robocopy", kind: "bucket", pos: [4.6, 1.9] },
      ],
      edges: [
        { from: "client", to: "iis" },
        { from: "iis", to: "api", label: "internal" },
        { from: "api", to: "disk", label: ".part → rename" },
        { from: "disk", to: "backup" },
      ],
      steps: [
        {
          title: "One door in",
          body: "IIS is the only public entry point: a single locked-down port, with nothing else exposed.",
          nodes: ["client", "iis"],
        },
        {
          title: "Trust nothing",
          body: "FastAPI runs internally and handles auth and validation. Every image is opened with Pillow, not trusted by its extension.",
          nodes: ["iis", "api"],
        },
        {
          title: "Write atomically",
          body: "Uploads are written to a .part file and renamed only when complete, so an interrupted upload never leaves a broken file.",
          nodes: ["api", "disk"],
        },
        {
          title: "Stay up, keep copies",
          body: "NSSM keeps the service running as a Windows service, and scheduled Robocopy jobs back up the store.",
          nodes: ["disk", "backup"],
        },
      ],
    },
  },
];

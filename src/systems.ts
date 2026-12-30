// Data for the system architecture diagrams. Positions are [x, y] on the diagram plane.

export type NodeKind = "client" | "bucket" | "queue" | "compute" | "database" | "network" | "proxy" | "cache";

export type SystemNode = {
  id: string;
  label: string;
  service: string;
  kind: NodeKind;
  pos: [number, number];
  tone?: "error";
};

export type SystemEdge = { from: string; to: string; tone?: "error"; label?: string };

export type SystemStep = { title: string; body: string; nodes: string[] };

export type Zone = { label: string; from: [number, number]; to: [number, number] };

export type System = {
  id: string;
  tab: string;
  project: string;
  nodes: SystemNode[];
  edges: SystemEdge[];
  zones?: Zone[];
  steps: SystemStep[];
};

export const kindLabel: Record<NodeKind, string> = {
  client: "Client",
  bucket: "Storage",
  queue: "Queue",
  compute: "Compute",
  database: "Database",
  network: "Network",
  proxy: "Proxy",
  cache: "Cache",
};

// One colour per node kind — drives both the diagram accent bars and the legend.
export const kindColor: Record<NodeKind, string> = {
  client: "#64748b",
  bucket: "#0ea5e9",
  queue: "#8b5cf6",
  compute: "#f59e0b",
  database: "#4f46e5",
  network: "#6366f1",
  proxy: "#14b8a6",
  cache: "#eab308",
};

export const systems: System[] = [
  {
    id: "ingest",
    tab: "Ingestion pipeline",
    project: "TrueRead Analytics",
    nodes: [
      { id: "app", label: "Field devices", service: "Meter readings", kind: "client", pos: [-6, 0] },
      { id: "s3", label: "Upload bucket", service: "Amazon S3", kind: "bucket", pos: [-3, 0] },
      { id: "sqs", label: "Ingest queue", service: "Amazon SQS", kind: "queue", pos: [0, 0] },
      { id: "lambda", label: "Validator", service: "AWS Lambda", kind: "compute", pos: [3, 0] },
      { id: "pg", label: "PostgreSQL", service: "Aurora", kind: "database", pos: [6.2, -1.7] },
      { id: "results", label: "Results", service: "S3 archive", kind: "bucket", pos: [6.2, 1.7] },
      { id: "failed", label: "Failed", service: "S3 + reason", kind: "bucket", pos: [3, 3.4], tone: "error" },
      { id: "dlq", label: "Dead-letter queue", service: "Amazon SQS", kind: "queue", pos: [0, 3.4], tone: "error" },
    ],
    edges: [
      { from: "app", to: "s3" },
      { from: "s3", to: "sqs", label: "S3 event" },
      { from: "sqs", to: "lambda" },
      { from: "lambda", to: "pg" },
      { from: "lambda", to: "results" },
      { from: "lambda", to: "failed", tone: "error" },
      { from: "sqs", to: "dlq", tone: "error" },
    ],
    steps: [
      {
        title: "Upload",
        body: "Field devices upload batches of meter readings as JSON files to S3.",
        nodes: ["app", "s3"],
      },
      {
        title: "Queue",
        body: "Each upload fires an S3 event onto SQS, so the upload API answers straight away and the real work happens behind it.",
        nodes: ["s3", "sqs"],
      },
      {
        title: "Validate & write",
        body: "A Lambda consumer checks structure and business rules, then splits the payload across normalised tables in one transaction. A failure rolls back cleanly.",
        nodes: ["sqs", "lambda", "pg"],
      },
      {
        title: "Archive",
        body: "Every payload ends up somewhere: the results bucket on success, or the failed bucket with the error reason attached.",
        nodes: ["lambda", "results", "failed"],
      },
      {
        title: "Retry",
        body: "Visibility-timeout retries handle blips. Messages that keep failing land in a dead-letter queue, and CloudWatch alarms fire when it grows.",
        nodes: ["sqs", "dlq"],
      },
    ],
  },
  {
    id: "utinix",
    tab: "RAG platform",
    project: "Utinix AI",
    zones: [{ label: "PostgreSQL", from: [1.95, -2.9], to: [4.65, 3.5] }],
    nodes: [
      { id: "docs", label: "Documents", service: "Company knowledge", kind: "client", pos: [-5.8, -1.9] },
      { id: "queue", label: "Job queue", service: "PostgreSQL", kind: "queue", pos: [-2.95, -1.9] },
      { id: "worker", label: "Workers", service: "Retry & recover", kind: "compute", pos: [-0.1, -1.9] },
      { id: "store", label: "Knowledge store", service: "pgvector", kind: "database", pos: [3.3, -1.9] },
      { id: "ask", label: "AI assistants", service: "Ask a question", kind: "client", pos: [-5.8, 1.7] },
      { id: "api", label: "API", service: "FastAPI", kind: "compute", pos: [-2.95, 1.7] },
      { id: "rls", label: "Permissions", service: "Row-level security", kind: "database", pos: [-0.1, 1.7] },
      { id: "vector", label: "Vector search", service: "By meaning", kind: "database", pos: [3.3, 0.7] },
      { id: "text", label: "Full-text search", service: "By exact words", kind: "database", pos: [3.3, 2.7] },
      { id: "rrf", label: "Rank fusion", service: "One ranked list", kind: "compute", pos: [6.4, 1.7] },
    ],
    edges: [
      { from: "docs", to: "queue" },
      { from: "queue", to: "worker" },
      { from: "worker", to: "store" },
      { from: "ask", to: "api" },
      { from: "api", to: "rls" },
      { from: "rls", to: "vector" },
      { from: "rls", to: "text" },
      { from: "vector", to: "rrf" },
      { from: "text", to: "rrf" },
    ],
    steps: [
      {
        title: "Ingest",
        body: "New documents become jobs in a PostgreSQL table. Workers claim them with FOR UPDATE SKIP LOCKED, so two workers never hold the same job at once.",
        nodes: ["docs", "queue", "worker", "store"],
      },
      {
        title: "Recover",
        body: "Workers send heartbeats while they run. Failed jobs are retried, and jobs left behind by a stopped worker go back to be picked up again.",
        nodes: ["queue", "worker"],
      },
      {
        title: "Check access",
        body: "When an assistant asks a question, row-level security limits the search to what that person is allowed to see.",
        nodes: ["ask", "api", "rls"],
      },
      {
        title: "Search two ways",
        body: "Vector search finds passages by meaning. Full-text search catches the exact terms that meaning alone can miss.",
        nodes: ["rls", "vector", "text"],
      },
      {
        title: "Merge",
        body: "Reciprocal Rank Fusion combines both sets of results into one ranked list for the assistant to answer from.",
        nodes: ["vector", "text", "rrf"],
      },
    ],
  },
  {
    id: "hybrid",
    tab: "Hybrid-cloud database",
    project: "TrueRead",
    zones: [
      { label: "AWS VPC · private subnets", from: [-3.7, -2.9], to: [0.5, 2.9] },
      { label: "On-premises", from: [1.3, -2.9], to: [5.5, 2.9] },
    ],
    nodes: [
      { id: "client", label: "Apps", service: "Field & web", kind: "client", pos: [-6.3, -1.5] },
      { id: "apigw", label: "API Gateway", service: "Amazon API Gateway", kind: "network", pos: [-6.3, 1.5] },
      { id: "lambda", label: "Lambda", service: "Many instances", kind: "compute", pos: [-1.6, 1.5] },
      { id: "nat", label: "NAT Gateway", service: "Egress", kind: "network", pos: [-1.6, -1.5] },
      { id: "pool", label: "PgBouncer", service: "Connection pool", kind: "proxy", pos: [3.4, -1.5] },
      { id: "pg", label: "PostgreSQL 15", service: "On-prem server", kind: "database", pos: [3.4, 1.5] },
    ],
    edges: [
      { from: "client", to: "apigw" },
      { from: "apigw", to: "lambda" },
      { from: "lambda", to: "nat" },
      { from: "nat", to: "pool", label: "SSL" },
      { from: "pool", to: "pg" },
    ],
    steps: [
      {
        title: "Entry",
        body: "Requests from the field and web apps come in through API Gateway and run on Lambda inside the VPC's private subnets.",
        nodes: ["client", "apigw", "lambda"],
      },
      {
        title: "Way out",
        body: "The functions have no public IP of their own. Traffic to the on-premises network leaves through a NAT Gateway.",
        nodes: ["lambda", "nat"],
      },
      {
        title: "Encrypted link",
        body: "SSL is enforced on every connection to the database server, so nothing crosses the network in plain text.",
        nodes: ["nat", "pool"],
      },
      {
        title: "Pooling",
        body: "Each Lambda invocation would otherwise open its own connection. PgBouncer pools them, so PostgreSQL sees a small, steady number.",
        nodes: ["pool", "pg"],
      },
    ],
  },
  {
    id: "review",
    tab: "Image review",
    project: "Image Review & Data Quality",
    nodes: [
      { id: "browser", label: "Reviewer", service: "React app", kind: "client", pos: [-5, 0] },
      { id: "api", label: "Review API", service: "DRF", kind: "compute", pos: [-1, 0] },
      { id: "redis", label: "Cache", service: "Redis", kind: "cache", pos: [3.2, -1.7] },
      { id: "pg", label: "Verdicts", service: "PostgreSQL", kind: "database", pos: [3.2, 1.7] },
      { id: "s3", label: "Meter images", service: "Amazon S3", kind: "bucket", pos: [-1, 3.4] },
    ],
    edges: [
      { from: "browser", to: "api" },
      { from: "api", to: "redis" },
      { from: "s3", to: "browser", label: "pre-signed URL" },
      { from: "api", to: "pg" },
    ],
    steps: [
      {
        title: "Next batch",
        body: "The reviewer's browser asks the API for the next batch of records to check.",
        nodes: ["browser", "api"],
      },
      {
        title: "Cache first",
        body: "Image metadata and pre-signed URLs come from Redis, so the API doesn't redo the slow lookups.",
        nodes: ["api", "redis"],
      },
      {
        title: "Images direct",
        body: "Images load straight from S3 through those URLs, and the browser prefetches the next few so moving on feels instant.",
        nodes: ["s3", "browser"],
      },
      {
        title: "Verdicts",
        body: "Decisions go back to PostgreSQL in batches, with a full audit trail that other teams query directly.",
        nodes: ["api", "pg"],
      },
    ],
  },
];

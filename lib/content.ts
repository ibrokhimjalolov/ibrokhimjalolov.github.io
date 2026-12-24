export const site = {
  url: "https://ibrokhimjalolov.github.io",
  name: "Ibrokhim Jalolov",
  handle: "ibrokh.im",
  email: "ibrohimbekjalolov2110@gmail.com",
  resume: "https://ibrokhimjalolov.github.io/Ibrokhim_Jalolov_Resume.pdf",
  title: "Ibrokhim Jalolov, software engineer",
  description:
    "Software engineer in Tashkent building LLM infrastructure, production ML and backend systems for millions of users. ICPC Champion of Uzbekistan.",
} as const;

export const profiles = [
  { label: "GitHub", host: "github.com", href: "https://github.com/ibrokhimjalolov" },
  { label: "Telegram", host: "t.me", href: "https://t.me/ibrohimjalolov" },
  { label: "LinkedIn", host: "linkedin.com", href: "https://linkedin.com/in/ibrokhimjalolov" },
  { label: "LeetCode", host: "leetcode.com", href: "https://leetcode.com/u/IbrokhimJalolov" },
] as const;

export const sections = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "awards", label: "Awards" },
  { id: "leetcode", label: "LeetCode" },
  { id: "stack", label: "Stack" },
  { id: "contact", label: "Contact" },
] as const;

export const areas = [
  {
    id: "llm",
    title: "LLM infrastructure",
    text: "MCP gateways for LLM agents, RAG with hybrid search, reranking and grounded citations, production latency diagnosis.",
  },
  {
    id: "identity",
    title: "Identity verification",
    text: "KYC pipelines, liveness detection, 1:1 face matching and a FaceID SDK built from scratch.",
  },
  {
    id: "high-load",
    title: "High-load backends",
    text: "Microservices at 10K+ RPS, 200+ Kubernetes pods, auth layers, API gateways with metering and analytics.",
  },
] as const;

export interface Job {
  id: string;
  company: string;
  role: string;
  context: string;
  /** [year, month], month is 1-based. */
  start: [number, number];
  end: [number, number] | null;
  points: string[];
}

export const jobs: Job[] = [
  {
    id: "domo",
    company: "DOMO",
    role: "Software Engineer, AI / Backend",
    context: "HomeTech and utility payments, 2M+ users",
    start: [2025, 11],
    end: null,
    points: [
      "Built the MCP Gateway connecting LLM agents to Jira, Confluence, RAGFlow, Telegram and Teams (FastAPI, FastMCP, Entra OAuth).",
      "Designed RAG for the support assistant: semantic chunking, hybrid search, reranking, grounded citations.",
      "Diagnosed Gemini latency in production; added silent-dissatisfaction logging.",
    ],
  },
  {
    id: "validation",
    company: "Validation.uz",
    role: "Software Engineer, Backend",
    context: "KYC infrastructure for external clients",
    start: [2025, 2],
    end: null,
    points: [
      "Owned the KYC pipeline end to end: liveness detection and 1:1 face matching.",
      "Built a FaceID validation SDK from scratch (OpenCV, face-recognition models).",
      "Shipped the client API gateway: permissions, token auth, metering, Grafana analytics.",
    ],
  },
  {
    id: "imkon",
    company: "Imkon",
    role: "Backend Developer",
    context: "Microservices platform, 100K+ users",
    start: [2023, 8],
    end: [2025, 2],
    points: [
      "Scaled to 10K+ RPS; ran and tuned 200+ Kubernetes pods.",
      "Go, Redis and JWT auth layer, passport liveness checks, real-time messenger.",
    ],
  },
  {
    id: "uic",
    company: "UIC Group",
    role: "Backend Developer",
    context: "Client projects",
    start: [2022, 3],
    end: [2023, 10],
    points: [
      "Django backends, from landing pages to large e-commerce (PostgreSQL, Redis, Elasticsearch).",
    ],
  },
];

export const results = [
  { year: 2024, contest: "Republican Olympiad in Informatics & IT, Uzbekistan", result: "1st degree" },
  { year: 2022, contest: "ICPC Certificate of Achievement", result: "4th place" },
  { year: 2020, contest: "Rosatom Physics & Math Olympiad (MEPhI), mathematics", result: "3rd degree" },
];

export const stack = [
  { group: "ML", items: "RAG, MCP, LLM APIs, Claude Agent SDK, OpenCV" },
  { group: "Infra", items: "Kubernetes, Docker, PostgreSQL, MongoDB, Redis, RabbitMQ, Elasticsearch, Grafana" },
  { group: "Languages", items: "Python, Go, SQL" },
  { group: "Open source", items: "Uzbek NLP: UzbekTagger, UzMorphAnalyser, Tilmoch" },
];

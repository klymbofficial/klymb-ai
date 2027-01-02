/**
 * Advanced System Design: the follow-on course that comes free with System
 * Design Essentials for everyone who joins while the New Year offer runs
 * (SD_OFFER.endsAt). This is its outline, for the offer page, the course page and
 * the lessons themselves; lib/advanced-access says who may open them.
 *
 * The final 48 lessons, in the order approved on 25 Dec 2026. It is separate
 * from the 21-day schedule, the refund and the final assessment.
 */
export interface AdvancedModule {
  title: string;
  lessons: readonly string[];
}

export const ADVANCED_TITLE = "Advanced System Design";
export const ADVANCED_PATH = "/learn/system-design/advanced";

export const ADVANCED_MODULES: readonly AdvancedModule[] = [
  {
    title: "Start here: numbers, APIs and architecture",
    lessons: [
      "Estimation, APIs and data modelling",
      "Monolith or microservices: when to split",
      "How services talk: REST, gRPC, GraphQL and events",
    ],
  },
  {
    title: "Core distributed-systems ideas",
    lessons: [
      "Consistency, CAP and quorum",
      "Consistent hashing and hot keys",
      "Caching, deeper",
      "Queues, Kafka and event streams",
      "Transactions across services",
      "Rate limiters and overload",
      "Monitoring and running in production",
    ],
  },
  {
    title: "Deeper foundations",
    lessons: [
      "Concurrency, locking and isolation",
      "Inside the database: storage and replication",
      "Batch and stream processing",
      "Fast reads: denormalising, read models and CQRS",
      "Failover, leader election and consensus",
      "Running in more than one region",
      "The network under every request",
      "Live updates: polling, SSE or WebSockets",
      "Security in system design",
      "Shipping safely, and where to run it",
      "Changing a live system without downtime",
    ],
  },
  {
    title: "Choosing your tools",
    lessons: [
      "Which tool to pick, and why",
    ],
  },
  {
    title: "More design problems",
    lessons: [
      "Design nearby search",
      "Design search and autocomplete",
      "Design a URL shortener and unique IDs",
      "Design a leaderboard and ad-click counting",
      "Design a payment system",
      "Design a flash sale",
      "Design file storage and sync",
      "Design collaborative editing",
      "Design a distributed job scheduler",
      "Design a web crawler",
      "Design a key-value store",
      "Design group chat",
      "Design live streaming with comments",
      "Design a video call",
      "Design a monitoring and logging system",
    ],
  },
  {
    title: "Advanced AI system design",
    lessons: [
      "RAG vs fine-tuning, reranking and AI caching",
      "Document search at scale: scans, tables and vector indexes",
      "AI agents and tool calling",
      "Memory and multi-agent systems",
      "Testing and releasing an AI bot safely",
      "Serve an AI model: GPUs, batching and capacity",
      "Design a voice AI assistant",
      "Design a recommendation system",
      "Design a fraud check that answers in 100 ms",
      "Keep a model good: drift, retraining and safe release",
    ],
  },
  {
    title: "Capstone",
    lessons: [
      "A full mock interview",
    ],
  },
];

export const ADVANCED_LESSON_COUNT = ADVANCED_MODULES.reduce((n, m) => n + m.lessons.length, 0);

/** "7 modules · 48 lessons" */
export const ADVANCED_SIZE = `${ADVANCED_MODULES.length} modules · ${ADVANCED_LESSON_COUNT} lessons`;

/** The finished videos have one voice, so say so wherever the course is offered, above all on the English page. */
export const ADVANCED_LANGUAGE = "Videos in Hinglish, with English on screen.";

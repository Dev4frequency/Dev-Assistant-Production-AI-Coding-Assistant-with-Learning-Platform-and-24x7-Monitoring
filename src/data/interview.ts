export type InterviewQuestion = {
  id: string;
  title: string;
  kind: "dsa" | "system-design" | "core" | "behavioral";
  difficulty: "Easy" | "Medium" | "Hard";
  asked: string[];
  prompt: string;
  approach: string;
  complexity?: string;
  moduleId?: string;
};

export const COMPANIES = [
  "Google", "Amazon", "Microsoft", "Meta", "Netflix", "Uber", "Atlassian", "Stripe", "Adobe", "Flipkart",
];

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    id: "iq-two-sum-variants",
    title: "Two Sum → K-Sum family",
    kind: "dsa",
    difficulty: "Easy",
    asked: ["Google", "Amazon", "Microsoft", "Adobe"],
    prompt: "Given an array and a target, return indices of two numbers adding to the target. Then generalise to 3-Sum and 4-Sum with distinct tuples.",
    approach: "Hash map of value → index for the 2-sum base case. For k-sum, sort once and recursively reduce k with a two-pointer scan at k = 2, skipping duplicates at every level.",
    complexity: "2-Sum O(n) time / O(n) space · k-Sum O(n^(k-1))",
    moduleId: "arrays-hashing",
  },
  {
    id: "iq-lru",
    title: "Design an LRU cache",
    kind: "dsa",
    difficulty: "Medium",
    asked: ["Amazon", "Meta", "Uber", "Flipkart"],
    prompt: "Implement get/put in O(1) with a fixed capacity, evicting the least-recently-used key.",
    approach: "Hash map for O(1) lookup plus a doubly linked list ordering recency. Every touch unlinks the node and re-inserts it at the head; eviction pops the tail.",
    complexity: "O(1) amortised per op · O(capacity) space",
    moduleId: "linked-lists",
  },
  {
    id: "iq-topk",
    title: "Top K frequent elements in a stream",
    kind: "dsa",
    difficulty: "Medium",
    asked: ["Google", "Netflix", "Stripe"],
    prompt: "Return the k most frequent elements of an array, then adapt it for an unbounded stream.",
    approach: "Counting map + bucket sort by frequency for the offline case (O(n)). For streams, keep a size-k min-heap keyed on count, or approximate with Count-Min Sketch when memory is bounded.",
    complexity: "O(n) offline · O(n log k) streaming",
    moduleId: "heaps",
  },
  {
    id: "iq-word-ladder",
    title: "Shortest transformation (Word Ladder)",
    kind: "dsa",
    difficulty: "Hard",
    asked: ["Amazon", "Microsoft"],
    prompt: "Find the shortest transformation sequence from beginWord to endWord changing one letter at a time using a dictionary.",
    approach: "Model words as graph nodes with wildcard buckets (h*t) as adjacency. BFS level by level; bidirectional BFS from both ends roughly square-roots the frontier.",
    complexity: "O(N · L²) with L = word length",
    moduleId: "graphs",
  },
  {
    id: "iq-median-stream",
    title: "Median of a data stream",
    kind: "dsa",
    difficulty: "Hard",
    asked: ["Google", "Uber"],
    prompt: "Support addNum(x) and findMedian() over an unbounded stream.",
    approach: "Two heaps: a max-heap for the lower half and a min-heap for the upper half, rebalanced so their sizes differ by at most one. Median is a heap top or the average of both.",
    complexity: "O(log n) insert · O(1) query",
    moduleId: "heaps",
  },
  {
    id: "iq-rate-limiter",
    title: "Design a distributed rate limiter",
    kind: "system-design",
    difficulty: "Medium",
    asked: ["Stripe", "Amazon", "Atlassian"],
    prompt: "Limit each API key to N requests per minute across a fleet of stateless servers.",
    approach: "Sliding-window counters in Redis keyed by (apiKey, windowBucket) with atomic Lua INCR+EXPIRE. Token bucket if bursts must be allowed. Discuss clock skew, hot keys, sharding by key hash, and fail-open vs fail-closed.",
    moduleId: "system-design-basics",
  },
  {
    id: "iq-url-shortener",
    title: "Design a URL shortener at 10k writes/s",
    kind: "system-design",
    difficulty: "Medium",
    asked: ["Google", "Microsoft", "Flipkart"],
    prompt: "Design bit.ly: short code generation, redirects, analytics, custom aliases.",
    approach: "Base62 encode a globally unique 64-bit id (Snowflake or per-shard ranges) instead of hashing to avoid collisions. Reads dominate ~100:1 → CDN + cache in front of a KV store. Analytics goes to an append-only event pipeline, never the hot path.",
    moduleId: "system-design-basics",
  },
  {
    id: "iq-newsfeed",
    title: "Design a news feed",
    kind: "system-design",
    difficulty: "Hard",
    asked: ["Meta", "Netflix"],
    prompt: "Design the timeline for 500M daily users with celebrity accounts.",
    approach: "Hybrid fan-out: push to followers' feed stores for normal users, pull at read time for celebrities to avoid write amplification. Rank with a scoring service, cache the top slice, and paginate on a cursor rather than an offset.",
    moduleId: "system-design-basics",
  },
  {
    id: "iq-chat",
    title: "Design a real-time chat service",
    kind: "system-design",
    difficulty: "Hard",
    asked: ["Uber", "Atlassian", "Meta"],
    prompt: "1:1 and group messaging with delivery receipts and offline sync.",
    approach: "Persistent WebSocket layer with a connection registry, message store partitioned by conversation id, monotonic sequence numbers for ordering and gap detection, and a push-notification fallback when a device is offline.",
    moduleId: "system-design-basics",
  },
  {
    id: "iq-indexing",
    title: "Why is my query slow? (indexes & plans)",
    kind: "core",
    difficulty: "Medium",
    asked: ["Amazon", "Stripe", "Adobe"],
    prompt: "A query over 50M rows takes 8 seconds. Walk through diagnosis.",
    approach: "Read EXPLAIN ANALYZE first: seq scan vs index scan, row estimate vs actual. Add a composite index matching the filter + sort order, watch selectivity and column order, avoid functions on indexed columns, and consider partial or covering indexes.",
    moduleId: "databases",
  },
  {
    id: "iq-transactions",
    title: "Isolation levels and race conditions",
    kind: "core",
    difficulty: "Medium",
    asked: ["Stripe", "Google"],
    prompt: "Two concurrent transfers read the same balance. What breaks, and at which isolation level?",
    approach: "Explain dirty read, non-repeatable read, phantom, and write skew. Read Committed still allows lost updates → use SELECT ... FOR UPDATE, an atomic UPDATE ... SET balance = balance - x WHERE balance >= x, or Serializable with retry on 40001.",
    moduleId: "databases",
  },
  {
    id: "iq-event-loop",
    title: "Explain the JS event loop and microtasks",
    kind: "core",
    difficulty: "Easy",
    asked: ["Adobe", "Flipkart", "Atlassian"],
    prompt: "Predict the output order of setTimeout, Promise.then and await inside a loop.",
    approach: "Call stack drains → all microtasks (promises, queueMicrotask) run → one macrotask (timer, I/O) → repeat. await resumes as a microtask, so promise callbacks always beat setTimeout(0).",
    moduleId: "javascript-core",
  },
  {
    id: "iq-conflict",
    title: "Tell me about a time you disagreed with your team",
    kind: "behavioral",
    difficulty: "Easy",
    asked: ["Google", "Amazon", "Microsoft", "Meta"],
    prompt: "Behavioural round: technical disagreement and how it resolved.",
    approach: "STAR: Situation, Task, Action, Result. Keep it specific, own your part, quantify the outcome, and end with what you'd do differently. Avoid blaming teammates.",
  },
  {
    id: "iq-failure",
    title: "Describe a production incident you caused",
    kind: "behavioral",
    difficulty: "Medium",
    asked: ["Netflix", "Stripe", "Uber"],
    prompt: "Ownership round: an outage, your role, and the follow-up.",
    approach: "Timeline → detection → mitigation → root cause → the permanent guardrail you shipped after. Interviewers score blameless analysis and prevention, not the absence of mistakes.",
  },
];

export const KINDS = [
  { id: "dsa", label: "DSA" },
  { id: "system-design", label: "System Design" },
  { id: "core", label: "Core CS" },
  { id: "behavioral", label: "Behavioural" },
] as const;

// Phase 9.2: mock-interview question sets live server-side so the
// keyword-scoring keys never ship in the frontend bundle, and so Easy /
// Medium / Hard are genuinely different sets (the Phase 9 audit found
// difficulty was cosmetic). Prompts only are sent to the browser;
// scoring happens here and is labelled keyword-based practice feedback,
// never AI evaluation.
export type MockRole = "software-engineer" | "data-analyst" | "hr-round";
export type MockDifficulty = "easy" | "medium" | "hard";
export interface MockQuestion { id: string; prompt: string; topic: string; keys: string[]; }
export const MOCK_ROLE_LABELS: Record<MockRole, string> = {
  "software-engineer": "Software Engineer",
  "data-analyst": "Data Analyst",
  "hr-round": "HR Round",
};
const q = (id: string, topic: string, prompt: string, keys: string[]): MockQuestion => ({ id, topic, prompt, keys });
export const MOCK_SETS: Record<MockRole, Record<MockDifficulty, MockQuestion[]>> = {
  "software-engineer": {
    easy: [
      q("se-e1", "Projects", "Tell me about a project you built. What does it do?", ["built", "users", "feature", "learned"]),
      q("se-e2", "DSA", "What is the difference between an array and a linked list?", ["index", "memory", "insert", "access"]),
      q("se-e3", "OOP", "What is object-oriented programming? Name its main principles.", ["class", "object", "encapsulation", "inheritance", "polymorphism"]),
      q("se-e4", "DBMS", "What is a primary key in a database table?", ["unique", "identify", "row", "null"]),
      q("se-e5", "Web", "What happens when you type a URL in the browser and press Enter?", ["dns", "server", "request", "response", "render"]),
    ],
    medium: [
      q("se-m1", "Projects", "Explain a project you built end to end. What was hardest?", ["built", "challenge", "result", "learned", "users"]),
      q("se-m2", "DSA", "How would you detect a cycle in a singly linked list?", ["slow", "fast", "pointer", "meet", "cycle"]),
      q("se-m3", "OS", "Difference between process and thread?", ["memory", "shared", "overhead", "communication"]),
      q("se-m4", "System Design", "Design a URL shortener at a high level.", ["hash", "database", "redirect", "scale", "cache"]),
      q("se-m5", "Debugging", "Tell me about a bug you fixed and how you found it.", ["debug", "logs", "root cause", "test", "fix"]),
    ],
    hard: [
      q("se-h1", "DSA", "Design an LRU cache with O(1) get and put. Which structures and why?", ["hashmap", "doubly linked list", "evict", "constant", "order"]),
      q("se-h2", "System Design", "Design a rate limiter for a public API used by millions of clients.", ["window", "redis", "limit", "distributed", "burst"]),
      q("se-h3", "DBMS", "When would you add a database index, and what does it cost on writes?", ["query", "b-tree", "write", "storage", "selectivity"]),
      q("se-h4", "Concurrency", "Two threads increment a shared counter and the result is wrong. Why, and how do you fix it?", ["race", "atomic", "lock", "synchronized", "visibility"]),
      q("se-h5", "System Design", "Your API latency doubled after a deploy. Walk me through your investigation.", ["metrics", "logs", "rollback", "profile", "database", "cache"]),
    ],
  },
  "data-analyst": {
    easy: [
      q("da-e1", "SQL", "What does a SELECT query do, and what is a WHERE clause for?", ["rows", "columns", "filter", "table"]),
      q("da-e2", "Statistics", "What is the difference between mean and median?", ["average", "middle", "outliers", "skew"]),
      q("da-e3", "Excel", "Which Excel functions do you use most, and for what?", ["vlookup", "pivot", "sumif", "filter"]),
      q("da-e4", "Data cleaning", "What do you check first when you receive a new dataset?", ["missing", "duplicates", "types", "range"]),
      q("da-e5", "Visualisation", "When would you use a bar chart instead of a line chart?", ["categories", "compare", "trend", "time"]),
    ],
    medium: [
      q("da-m1", "Data cleaning", "How do you clean a messy dataset before analysis?", ["missing", "duplicates", "outliers", "types", "validate"]),
      q("da-m2", "SQL", "Explain JOIN types in SQL with an example.", ["inner", "left", "rows", "matching"]),
      q("da-m3", "Analysis", "A metric dropped 20% overnight. How do you investigate?", ["segment", "compare", "pipeline", "external", "hypothesis"]),
      q("da-m4", "Statistics", "Mean vs median — when is median better?", ["skew", "outliers", "distribution"]),
      q("da-m5", "Communication", "How would you present findings to a non-technical manager?", ["story", "chart", "recommendation", "impact"]),
    ],
    hard: [
      q("da-h1", "SQL", "Write the approach to find the second-highest salary per department without window functions, then with them.", ["group", "max", "rank", "partition", "subquery"]),
      q("da-h2", "Experimentation", "An A/B test shows +2% conversion at p=0.04. Do you ship it? What else do you check?", ["sample", "significance", "segment", "guardrail", "duration"]),
      q("da-h3", "Statistics", "Explain Simpson's paradox with an example from product data.", ["aggregate", "segment", "reverse", "confound"]),
      q("da-h4", "Data modelling", "Design tables for tracking daily active users for a million-user app.", ["events", "partition", "distinct", "retention", "index"]),
      q("da-h5", "Analysis", "Revenue is flat but orders rose 15%. Decompose what could be happening.", ["average order value", "mix", "discount", "segment", "returns"]),
    ],
  },
  "hr-round": {
    easy: [
      q("hr-e1", "Introduction", "Tell me about yourself in one minute.", ["student", "skills", "project", "goal"]),
      q("hr-e2", "Motivation", "Why do you want this role?", ["interest", "learn", "company", "grow"]),
      q("hr-e3", "Strengths", "What is your biggest strength? Give an example.", ["strength", "example", "result"]),
      q("hr-e4", "Logistics", "Are you comfortable relocating for this role?", ["yes", "flexible", "opportunity"]),
      q("hr-e5", "Teamwork", "Do you prefer working alone or in a team? Why?", ["team", "collaborate", "communicate", "example"]),
    ],
    medium: [
      q("hr-m1", "Introduction", "Walk me through your journey from college to applying here.", ["college", "project", "internship", "goal"]),
      q("hr-m2", "Motivation", "Why should we hire you?", ["strength", "learn", "contribute", "example"]),
      q("hr-m3", "Career", "Where do you see yourself in three years?", ["grow", "skills", "responsibility", "team"]),
      q("hr-m4", "Teamwork", "Describe a conflict in a team and how you handled it.", ["listen", "understand", "resolve", "result"]),
      q("hr-m5", "Weakness", "What is a weakness you are actively working on?", ["weakness", "working", "improve", "example"]),
    ],
    hard: [
      q("hr-h1", "Failure", "Tell me about a time you failed at something important. What changed afterwards?", ["failed", "learned", "changed", "result", "honest"]),
      q("hr-h2", "Pressure", "You have two deadlines the same day and both owners say theirs is critical. What do you do?", ["prioritise", "communicate", "trade-off", "manager", "plan"]),
      q("hr-h3", "Feedback", "Describe critical feedback you received and how you responded.", ["feedback", "listen", "improve", "example", "result"]),
      q("hr-h4", "Ownership", "Tell me about a problem nobody owned that you picked up. Why you?", ["noticed", "initiative", "impact", "team", "result"]),
      q("hr-h5", "Motivation", "Why this company, specifically — and what would make you leave in a year?", ["company", "product", "grow", "learn", "honest"]),
    ],
  },
};
export const MOCK_QUESTION_COUNT = 5;
export function mockSet(role: MockRole, difficulty: MockDifficulty): MockQuestion[] {
  return MOCK_SETS[role]?.[difficulty] ?? [];
}
export function findMockQuestion(id: string): (MockQuestion & { role: MockRole; difficulty: MockDifficulty }) | null {
  for (const role of Object.keys(MOCK_SETS) as MockRole[])
    for (const difficulty of Object.keys(MOCK_SETS[role]) as MockDifficulty[]) {
      const hit = MOCK_SETS[role][difficulty].find(x => x.id === id);
      if (hit) return { ...hit, role, difficulty };
    }
  return null;
}
// Keyword-based practice feedback — labelled as such everywhere it is
// shown; this is not AI evaluation.
export function keywordScore(answer: string, keys: string[]): { score: number; feedback: string } {
  const text = answer.toLowerCase();
  const hit = keys.filter(k => text.includes(k));
  const words = answer.trim().split(/\s+/).filter(Boolean).length;
  const lengthBonus = Math.min(2, Math.floor(words / 40));
  const score = answer.trim() ? Math.min(10, Math.round((hit.length / keys.length) * 8) + lengthBonus) : 0;
  return {
    score,
    feedback: hit.length
      ? `Covered: ${hit.join(", ")}. Add a concrete example and numbers to strengthen it.`
      : "Too generic — add specific concepts, an example, and the outcome.",
  };
}

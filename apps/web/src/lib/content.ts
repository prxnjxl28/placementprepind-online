// Curated staging content. Company questions are practice variants based on
// publicly reported patterns — not verified/leaked company questions, and
// PlacementPrep is not affiliated with any company named here.
export type Level = "Easy" | "Medium" | "Hard";
export interface Company { slug: string; name: string; mono: string; logo: string; color: string; category: string; focus: string[]; rounds: string[]; tip: string; }
export const COMPANIES: Company[] = [
  { slug:"google", name:"Google", mono:"G", logo:"/logos/google.svg", color:"#4285F4", category:"Product", focus:["DSA","System design basics","Googleyness"], rounds:["Online assessment","Technical phone screen","Onsite coding + behavioural"], tip:"Think out loud: clarify, brute force, optimise, test edge cases." },
  { slug:"microsoft", name:"Microsoft", mono:"M", logo:"/logos/microsoft.svg", color:"#00A4EF", category:"Product", focus:["DSA","OOP","Projects"], rounds:["Online assessment","Technical interviews","AA / HR round"], tip:"Know your project deeply — architecture, trade-offs, what broke." },
  { slug:"amazon", name:"Amazon", mono:"a", logo:"/logos/amazon.svg", color:"#FF9900", category:"Product & E-commerce", focus:["DSA","Leadership Principles","OOP design"], rounds:["Online assessment","Technical rounds","Bar raiser"], tip:"Prepare STAR stories mapped to Leadership Principles." },
  { slug:"adobe", name:"Adobe", mono:"A", logo:"/logos/adobe.png", color:"#EB1000", category:"Product & SaaS", focus:["DSA","C++/Java","Aptitude"], rounds:["Aptitude + coding test","Technical interviews","HR round"], tip:"Strong fundamentals in OS, DBMS and one language deeply." },
  { slug:"flipkart", name:"Flipkart", mono:"F", logo:"/logos/flipkart.png", color:"#2874F0", category:"E-commerce", focus:["DSA","Machine coding","System design"], rounds:["Coding test","Machine coding","Design + hiring manager"], tip:"Machine coding: working, extensible code in limited time." },
  { slug:"atlassian", name:"Atlassian", mono:"A", logo:"/logos/atlassian.svg", color:"#0052CC", category:"Product & SaaS", focus:["DSA","Code design","Values"], rounds:["Coding assessment","Code design","Values interview"], tip:"Clean, testable code and honest values-based answers." },
  { slug:"accenture", name:"Accenture", mono:"A", logo:"/logos/accenture.svg", color:"#A100FF", category:"IT Services", focus:["Aptitude","Communication","Coding basics"], rounds:["Cognitive + technical assessment","Coding","Communication + HR"], tip:"Communication assessment matters as much as coding here." },
  { slug:"tcs", name:"TCS", mono:"TCS", logo:"/logos/tcs.svg", color:"#4B2E83", category:"IT Services", focus:["NQT aptitude","Coding","OOP"], rounds:["TCS NQT","Technical interview","Managerial + HR"], tip:"NQT score decides cadre — aptitude speed is the filter." },
  { slug:"infosys", name:"Infosys", mono:"Infy", logo:"/logos/infosys.svg", color:"#007CC3", category:"IT Services", focus:["Aptitude","Pseudocode","DBMS"], rounds:["Online test","Technical interview","HR interview"], tip:"Pseudocode and verbal ability carry real weight." },
  { slug:"wipro", name:"Wipro", mono:"W", logo:"/logos/wipro.svg", color:"#341C53", category:"IT Services", focus:["Aptitude","Essay writing","Coding"], rounds:["NLTH assessment","Technical interview","HR interview"], tip:"Written communication test is a genuine eliminator." },
];
// MCQ data lives ONLY behind the API (Phase 9.1): no prompts-with-keys,
// answer keys or explanations in the frontend bundle. The UI fetches
// GET /questions and reveals feedback via POST /questions/:id/answer.
export interface PublicQuestion { stableId: string; kind: string; prompt: string; topic: string; level: Level; options: string[]; companySlug: string | null; }
export const QUESTION_TOPICS = ["DSA","DBMS","OS","Networks","OOP","React","JavaScript","Web","System Design","Aptitude"];
export const INTERVIEW_QS: Record<string, {q:string; keys:string[]}[]> = {
  "Software Engineer": [
    {q:"Explain a project you built end to end. What was hardest?",keys:["built","challenge","result","learned","users"]},
    {q:"How would you detect a cycle in a singly linked list?",keys:["slow","fast","pointer","meet","cycle"]},
    {q:"Difference between process and thread?",keys:["memory","shared","overhead","communication"]},
    {q:"Design a URL shortener at a high level.",keys:["hash","database","redirect","scale","cache"]},
    {q:"Tell me about a bug you fixed and how you found it.",keys:["debug","logs","root cause","test","fix"]},
  ],
  "Data Analyst": [
    {q:"How do you clean a messy dataset before analysis?",keys:["missing","duplicates","outliers","types","validate"]},
    {q:"Explain JOIN types in SQL with an example.",keys:["inner","left","rows","matching"]},
    {q:"A metric dropped 20% overnight. How do you investigate?",keys:["segment","compare","pipeline","external","hypothesis"]},
    {q:"Mean vs median — when is median better?",keys:["skew","outliers","distribution"]},
    {q:"How would you present findings to a non-technical manager?",keys:["story","chart","recommendation","impact"]},
  ],
  "HR Round": [
    {q:"Tell me about yourself.",keys:["student","skills","project","goal"]},
    {q:"Why should we hire you?",keys:["strength","learn","contribute","example"]},
    {q:"Where do you see yourself in three years?",keys:["grow","skills","responsibility","team"]},
    {q:"Describe a conflict in a team and how you handled it.",keys:["listen","understand","resolve","result"]},
    {q:"Are you comfortable relocating for this role?",keys:["yes","flexible","opportunity"]},
  ],
};
// Manifest = full verified production bank. Reachable staging content is
// whatever GET /questions actually returns (36 curated seed questions);
// the UI labels the two separately and never conflates them.
export const MANIFEST_STATS = { questions: 1964, companies: 31, roles: 12, tracks: 9 };
export function keywordScore(answer: string, keys: string[]): { score: number; feedback: string } {
  const text = answer.toLowerCase(); const hit = keys.filter(k => text.includes(k));
  const lengthBonus = Math.min(2, Math.floor(answer.trim().split(/\s+/).filter(Boolean).length / 40));
  const score = Math.min(10, Math.round((hit.length / keys.length) * 8) + lengthBonus);
  return { score, feedback: hit.length ? `Covered: ${hit.join(", ")}. Add a concrete example and numbers to strengthen it.` : "Too generic — add specific concepts, an example, and the outcome." };
}

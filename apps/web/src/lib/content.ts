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
// Mock-interview sets + keyword scoring live server-side (Phase 9.2):
// GET /mock/questions returns prompts only, per role and difficulty.
export const MOCK_ROLES = [
  { slug: "software-engineer", label: "Software Engineer" },
  { slug: "data-analyst", label: "Data Analyst" },
  { slug: "hr-round", label: "HR Round" },
] as const;
// Manifest = full verified production bank. Reachable staging content is
// whatever GET /questions actually returns (36 curated seed questions);
// the UI labels the two separately and never conflates them.
export const MANIFEST_STATS = { questions: 1964, companies: 31, roles: 12, tracks: 9 };

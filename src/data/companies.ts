export type CompanyCategory = "IT Services" | "Product & SaaS" | "Fintech & E-commerce" | "Consulting & Banks";
export interface CompanyQuestion { q: string; topic: string; level: "Easy"|"Medium"|"Hard"; hint: string; }
export interface CompanyMode {
  slug: string; name: string; category: CompanyCategory; roles: string;
  focus: string[]; rounds: string[]; questions: CompanyQuestion[]; tip: string;
}
type Seed = [string,string,CompanyCategory,string,string[],string];
const S: Seed[] = [
["tcs","TCS","IT Services","Ninja / Digital / Prime — SDE, Systems Engineer",["Aptitude","Coding basics","DBMS","HR"],"TCS rewards speed in aptitude and clean basics. Revise DBMS, OOP and your final-year project end-to-end."],
["infosys","Infosys","IT Services","System Engineer / SP / DSE",["Pseudocode","DBMS","OOP","Puzzles"],"Pseudocode output questions decide shortlists — practise tracing loops and recursion on paper."],
["wipro","Wipro","IT Services","Project Engineer / Turbo",["Aptitude","Essay writing","Core CS"],"The essay round is a real filter: write a structured 200-word answer in 20 minutes."],
["hcltech","HCLTech","IT Services","Graduate Engineer Trainee",["Aptitude","Core CS","Communication"],"Brush up OS, networks and one programming language deeply rather than five shallowly."],
["tech-mahindra","Tech Mahindra","IT Services","Associate Software Engineer",["Aptitude","English","Core CS"],"Communication carries weight here — practise explaining your project in 90 seconds."],
["accenture","Accenture","IT Services","ASE / Advanced ASE",["Cognitive aptitude","Coding","Communication"],"Accenture's communication test is scored — speak clearly, avoid filler, structure answers."],
["capgemini","Capgemini","IT Services","Analyst / Senior Analyst (Exceller)",["Game-based aptitude","Pseudocode","English"],"Game rounds test pattern speed, not knowledge — do a few practice games before the drive."],
["cognizant","Cognizant","IT Services","GenC / GenC Pro / GenC Next",["Aptitude","Coding","SQL"],"SQL joins and basic coding patterns repeat often. Revise DBMS normalisation properly."],
["amazon","Amazon","Product & SaaS","SDE Intern / SDE-1",["DSA","Leadership Principles","System design basics"],"Every answer maps to a Leadership Principle. Prepare 6 STAR stories with numbers."],
["microsoft","Microsoft","Product & SaaS","SDE Intern / SDE",["DSA","Problem solving","Design thinking"],"Think aloud constantly — interviewers score your reasoning path, not just the final code."],
["google","Google","Product & SaaS","STEP / SWE Intern, SWE",["DSA","Algorithms","CS fundamentals"],"Graphs, DP and binary search dominate. State complexity before you code."],
["adobe","Adobe","Product & SaaS","MTS Intern / MTS-1",["DSA","OOP","Puzzles"],"Adobe loves OOP design and puzzle-style thinking alongside DSA."],
["salesforce","Salesforce","Product & SaaS","AMTS / Intern",["DSA","OOP","Values fit"],"Know the Ohana values and tie one project story to customer impact."],
["oracle","Oracle","Product & SaaS","Associate / Member Technical Staff",["DSA","DBMS","Java/C++"],"DBMS depth is non-negotiable — indexing, transactions and SQL optimisation."],
["sap","SAP","Product & SaaS","Associate Developer / Scholar",["DSA","OOP","DBMS"],"SAP Scholar route mixes work + MTech; be ready to explain why that path fits you."],
["atlassian","Atlassian","Product & SaaS","SDE Intern / Graduate SDE",["DSA","Code design","Values"],"The code-design round is unique: build clean, extensible classes, not just algorithms."],
["zoho","Zoho","Product & SaaS","Member Technical Staff",["Programming depth","Logic","No-framework coding"],"Zoho bans shortcuts — write logic from scratch, no library crutches."],
["freshworks","Freshworks","Product & SaaS","SDE Intern / SDE",["DSA","Web basics","Product sense"],"Show product thinking: how would a user actually use what you built?"],
["flipkart","Flipkart","Fintech & E-commerce","SDE Intern / SDE-1 (GRiD)",["DSA","Machine coding","System design"],"Machine coding = working, extensible code in 90 minutes. Practise LLD patterns."],
["swiggy","Swiggy","Fintech & E-commerce","SDE Intern / SDE-1",["DSA","Backend basics","APIs"],"Food-tech scale examples help: idempotency, retries, order-state machines."],
["zomato","Zomato","Fintech & E-commerce","SDE Intern / SDE-1",["DSA","Web dev","Product sense"],"Ship-and-iterate mindset wins; show side projects that real users touched."],
["razorpay","Razorpay","Fintech & E-commerce","SDE Intern / SDE-1",["DSA","APIs","Payments basics"],"Understand payment flows: webhooks, idempotency keys, reconciliation."],
["cred","CRED","Fintech & E-commerce","SDE Intern / SDE-1",["DSA","Design taste","Ownership"],"Craft matters — polish, edge cases and writing quality are scored."],
["phonepe","PhonePe","Fintech & E-commerce","SDE Intern / SDE-1",["DSA","Distributed basics","UPI flows"],"Know how UPI transactions flow and fail safely at scale."],
["deloitte","Deloitte","Consulting & Banks","Analyst / Technology Analyst",["Aptitude","Case basics","Communication"],"Structure answers like a consultant: problem, options, recommendation."],
["pwc","PwC","Consulting & Banks","Associate / Technology Consultant",["Aptitude","Data basics","Communication"],"Excel/SQL/data storytelling appears even in tech roles — revise basics."],
["ey","EY","Consulting & Banks","Analyst / Associate Consultant",["Aptitude","Tech + business fit"],"Link every tech answer to a business outcome."],
["kpmg","KPMG","Consulting & Banks","Analyst / Associate Consultant",["Aptitude","Communication","Domain basics"],"Clarity and professionalism carry consulting interviews."],
["goldman-sachs","Goldman Sachs","Consulting & Banks","Analyst / Summer Analyst (Engineering)",["DSA","Quant aptitude","CS fundamentals"],"Quant + coding both matter. Practise probability and mental maths."],
["jpmorgan","JPMorgan Chase","Consulting & Banks","SEP Intern / Analyst",["DSA","OOP","Hackathon (Code for Good)"],"Code for Good judges teamwork and working product, not just algorithms."],
["morgan-stanley","Morgan Stanley","Consulting & Banks","Technology Analyst / Intern",["DSA","OOP","DBMS"],"Finance-tech expects precision: edge cases and testing talk score points."],
];
const POOL: Record<CompanyCategory, CompanyQuestion[]> = {
"IT Services":[
{q:"Explain OOP pillars with one real example from your project.",topic:"OOP",level:"Easy",hint:"Encapsulation, inheritance, polymorphism, abstraction — one code example each."},
{q:"Difference between DELETE, TRUNCATE and DROP in SQL?",topic:"DBMS",level:"Easy",hint:"Row vs table, rollback, DDL vs DML."},
{q:"Write a program to reverse a string without built-in reverse, and find the second largest element in an array.",topic:"Coding",level:"Easy",hint:"Two pointers; single pass tracking max and second max."},
{q:"What happens when you type a URL in the browser?",topic:"Networks",level:"Medium",hint:"DNS → TCP → TLS → HTTP → rendering."},
{q:"Explain normalisation up to BCNF with an example table.",topic:"DBMS",level:"Medium",hint:"1NF atomic, 2NF partial dependency, 3NF transitive, BCNF determinant."},
{q:"Tell me about yourself and why this company.",topic:"HR",level:"Easy",hint:"Present → past → future, end with company-specific reason."}],
"Product & SaaS":[
{q:"Given an array, find two numbers that sum to a target in O(n).",topic:"DSA",level:"Easy",hint:"Hash map of complements."},
{q:"Design a URL shortener: APIs, storage, collisions, scale.",topic:"System Design",level:"Medium",hint:"Base62 IDs, cache hot links, rate limiting."},
{q:"Find the longest substring without repeating characters.",topic:"DSA",level:"Medium",hint:"Sliding window + last-seen index map."},
{q:"Explain how a hash map works internally, including resizing.",topic:"CS Fundamentals",level:"Medium",hint:"Buckets, load factor, chaining vs open addressing."},
{q:"Serialize and deserialize a binary tree.",topic:"DSA",level:"Hard",hint:"Preorder with null markers."},
{q:"Tell me about a time you disagreed with a teammate. What did you do?",topic:"Behavioural",level:"Medium",hint:"STAR format, end with what you learned."}],
"Fintech & E-commerce":[
{q:"How do you make a payment API idempotent?",topic:"APIs",level:"Medium",hint:"Idempotency key + stored response + unique constraint."},
{q:"Design a rate limiter for a public API.",topic:"System Design",level:"Medium",hint:"Token bucket vs sliding window, Redis counters."},
{q:"Find duplicate transactions in a stream of 10M records.",topic:"DSA",level:"Medium",hint:"Hash set, or Bloom filter if memory-bound."},
{q:"Explain database transactions and isolation levels with a money-transfer example.",topic:"DBMS",level:"Medium",hint:"ACID, dirty/non-repeatable/phantom reads."},
{q:"Design an order-tracking system with real-time status updates.",topic:"System Design",level:"Hard",hint:"State machine, websockets/polling, event queue."},
{q:"Why fintech/e-commerce, and why us specifically?",topic:"HR",level:"Easy",hint:"Tie to a product detail you actually used."}],
"Consulting & Banks":[
{q:"Estimate the number of UPI transactions in India per day.",topic:"Estimation",level:"Medium",hint:"Population → smartphone users → active UPI users → txns/day."},
{q:"SQL: find the second-highest salary per department.",topic:"SQL",level:"Medium",hint:"DENSE_RANK window function or correlated subquery."},
{q:"Explain a technical project to a non-technical client in 2 minutes.",topic:"Communication",level:"Easy",hint:"Problem → solution → impact, no jargon."},
{q:"A client dashboard is slow. How do you debug it end-to-end?",topic:"Problem Solving",level:"Medium",hint:"Frontend → API → query → indexes → caching."},
{q:"Probability: two fair dice, chance the sum is 8?",topic:"Quant",level:"Easy",hint:"5 favourable of 36 outcomes."},
{q:"Where do you see yourself in 3 years, and why consulting/banking tech?",topic:"HR",level:"Easy",hint:"Growth story that needs this firm's exposure."}],
};
export const COMPANIES: CompanyMode[] = S.map(([slug,name,category,roles,focus,tip])=>({
 slug,name,category,roles,focus,tip,
 rounds: category==="IT Services"?["Online aptitude / coding test","Technical interview","HR interview"]
   : category==="Consulting & Banks"?["Aptitude / online assessment","Technical + case interview","HR / partner round"]
   :["Online assessment","Technical (DSA/design) rounds","Hiring manager / culture round"],
 questions:[...POOL[category],
  {q:`Why ${name}? Name one ${name} product/service and one improvement you'd make.`,topic:"Company Fit",level:"Easy",hint:"Specific beats generic — show you researched."},
  {q:`Walk me through your best project as if I were a ${name} interviewer probing for depth.`,topic:"Project Deep-Dive",level:"Medium",hint:"Architecture, your role, hardest bug, what you'd redo."}],
}));
export const COMPANY_CATEGORIES = ["All","IT Services","Product & SaaS","Fintech & E-commerce","Consulting & Banks"] as const;

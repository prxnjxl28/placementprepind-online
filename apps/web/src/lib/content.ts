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
export interface MCQ { id: string; prompt: string; topic: string; level: Level; options: string[]; answerIndex: number; explain: string; company?: string; kind: "mcq"|"company"|"aptitude"; }
const M = (id:string,prompt:string,topic:string,level:Level,options:string[],answerIndex:number,explain:string,company?:string):MCQ=>({id,prompt,topic,level,options,answerIndex,explain,company,kind:company?"company":"mcq"});
export const MCQS: MCQ[] = [
M("q1","Time complexity of binary search on a sorted array?","DSA","Easy",["O(n)","O(log n)","O(n log n)","O(1)"],1,"Each step halves the search space."),
M("q2","Which structure gives LIFO order?","DSA","Easy",["Queue","Stack","Heap","Graph"],1,"Stack is last-in, first-out."),
M("q3","Worst-case time of quicksort with bad pivots?","DSA","Medium",["O(n log n)","O(n)","O(n²)","O(log n)"],2,"Unbalanced partitions degrade to O(n²)."),
M("q4","Detect a cycle in a singly linked list with O(1) extra space?","DSA","Medium",["Hash set","Floyd tortoise & hare","Reverse list","Sort nodes"],1,"Slow/fast pointers meet inside a cycle."),
M("q5","Which traversal gives sorted order for a BST?","DSA","Easy",["Preorder","Inorder","Postorder","Level order"],1,"Inorder visits left, root, right."),
M("q6","Hash table average lookup time?","DSA","Easy",["O(1)","O(log n)","O(n)","O(n log n)"],0,"Good hashing spreads keys evenly."),
M("q7","SQL: which clause filters after GROUP BY?","DBMS","Easy",["WHERE","HAVING","ORDER BY","LIMIT"],1,"HAVING filters grouped rows."),
M("q8","2NF removes which dependency?","DBMS","Medium",["Transitive","Partial","Full","Multivalued"],1,"2NF removes partial dependency on a composite key."),
M("q9","ACID 'I' stands for?","DBMS","Easy",["Integrity","Isolation","Indexing","Inheritance"],1,"Isolation keeps concurrent transactions separate."),
M("q10","Which index suits range queries best?","DBMS","Hard",["Hash index","B+ tree","Bitmap","Full-text"],1,"B+ trees keep keys ordered for ranges."),
M("q11","Deadlock needs all except?","OS","Medium",["Mutual exclusion","Hold and wait","Preemption","Circular wait"],2,"No-preemption is required; preemption breaks deadlock."),
M("q12","Which scheduling can starve long jobs?","OS","Medium",["FCFS","SJF","Round robin","Priority with aging"],1,"Shortest-job-first keeps postponing long jobs."),
M("q13","Virtual memory page fault means?","OS","Easy",["Disk error","Page not in RAM","CPU halt","Cache miss only"],1,"Referenced page must be loaded from disk."),
M("q14","TCP vs UDP: which guarantees delivery?","Networks","Easy",["UDP","TCP","Both","Neither"],1,"TCP acknowledges and retransmits."),
M("q15","DNS primarily maps?","Networks","Easy",["IP to MAC","Name to IP","Port to process","URL to HTML"],1,"Domain names resolve to IP addresses."),
M("q16","HTTPS default port?","Networks","Easy",["80","443","22","3306"],1,"443 is the HTTPS port."),
M("q17","In OOP, hiding internal state is?","OOP","Easy",["Inheritance","Encapsulation","Polymorphism","Abstraction only"],1,"Encapsulation bundles data with controlled access."),
M("q18","Method overriding is resolved at?","OOP","Medium",["Compile time","Runtime","Link time","Load time"],1,"Dynamic dispatch happens at runtime."),
M("q19","React: which hook runs after render for side effects?","React","Easy",["useState","useEffect","useMemo","useRef"],1,"useEffect runs after paint by default."),
M("q20","JS: typeof null returns?","JavaScript","Medium",["null","object","undefined","symbol"],1,"A long-standing JavaScript quirk."),
M("q21","JS closure captures?","JavaScript","Medium",["Only globals","Lexical scope variables","DOM nodes","Prototype chain only"],1,"Closures retain their lexical environment."),
M("q22","REST: which method is idempotent?","Web","Medium",["POST","PUT","PATCH always","CONNECT"],1,"Repeating PUT gives the same state."),
M("q23","A train covers 240 km in 4 hours. Speed?","Aptitude","Easy",["50 km/h","60 km/h","80 km/h","40 km/h"],1,"240/4 = 60 km/h."),
M("q24","20% of 450 is?","Aptitude","Easy",["80","90","100","45"],1,"0.2 × 450 = 90."),
M("q25","Next in series 2, 6, 12, 20, ?","Aptitude","Medium",["28","30","32","26"],1,"Differences 4,6,8,10 → 30."),
M("q26","If A:B = 2:3 and B:C = 4:5, A:C = ?","Aptitude","Medium",["8:15","2:5","3:5","4:15"],0,"A:B:C = 8:12:15."),
M("q27","Probability of two heads in two coin tosses?","Aptitude","Easy",["1/2","1/4","3/4","1/3"],1,"Only HH of 4 outcomes."),
M("q28","Cache hit ratio improves with?","OS","Hard",["Smaller cache","Locality of reference","More page faults","Random access"],1,"Temporal/spatial locality drives hits."),
M("q29","Load balancer mainly improves?","System Design","Medium",["Code quality","Availability & scale","Security only","DB schema"],1,"It spreads traffic across servers."),
M("q30","Eventual consistency means?","System Design","Hard",["Always stale","Replicas converge over time","No writes allowed","Single server only"],1,"Reads may lag, then converge."),
M("c1","Google-style: two-sum in O(n) uses?","DSA","Easy",["Sorting only","Hash map of complements","Recursion","Heap"],1,"Store seen values, look up target−x.","google"),
M("c2","Amazon-style: LRU cache needs?","DSA","Hard",["Array only","Hash map + doubly linked list","Stack","Trie"],1,"O(1) get/put via map + DLL.","amazon"),
M("c3","TCS NQT emphasises most?","Aptitude","Easy",["Only coding","Aptitude + coding both","Only HR","Only essays"],1,"NQT blends aptitude, reasoning and coding.","tcs"),
M("c4","Microsoft-style: reverse a linked list iteratively needs?","DSA","Medium",["Three pointers","Recursion only","Stack only","Sorting"],0,"Prev/current/next pointer walk.","microsoft"),
M("c5","Flipkart machine coding judges mainly?","System Design","Medium",["Slides","Working extensible code","Memorised answers","UI colours"],1,"Runnable, clean, extensible code.","flipkart"),
M("c6","Infosys pseudocode tests?","DSA","Easy",["Typing speed","Logic tracing","Drawing","Vocabulary only"],1,"Tracing logic without a compiler.","infosys"),
];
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
export const STATS = { questions: 1964, companies: 31, roles: 12, tracks: 9 };
export function keywordScore(answer: string, keys: string[]): { score: number; feedback: string } {
  const text = answer.toLowerCase(); const hit = keys.filter(k => text.includes(k));
  const lengthBonus = Math.min(2, Math.floor(answer.trim().split(/\s+/).filter(Boolean).length / 40));
  const score = Math.min(10, Math.round((hit.length / keys.length) * 8) + lengthBonus);
  return { score, feedback: hit.length ? `Covered: ${hit.join(", ")}. Add a concrete example and numbers to strengthen it.` : "Too generic — add specific concepts, an example, and the outcome." };
}

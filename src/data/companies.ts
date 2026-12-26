// Company Modes data — researched 27 Dec 2026 from public sources.
// basis "official" = company-published process/prep guidance.
// basis "reported" = paraphrased from public candidate interview experiences / prep sites.
// Practice variants based on reported patterns, NOT actual/leaked company questions.
// Patterns vary by drive, campus, team and year — verify against your drive notice.
import { EXTRA as IT_EXTRA } from "./questions/it-services";
import { EXTRA as PRODUCT_EXTRA } from "./questions/product-saas";
import { EXTRA as FINTECH_EXTRA } from "./questions/fintech";
import { EXTRA as CONSULTING_EXTRA } from "./questions/consulting-banks";
export type CompanyCategory = "IT Services" | "Product & SaaS" | "Fintech & E-commerce" | "Consulting & Banks";
export interface CompanyQuestion { q: string; topic: string; level: "Easy"|"Medium"|"Hard"; hint: string; source: string; basis: "official"|"reported"; }
export interface CompanyMode { slug: string; name: string; category: CompanyCategory; roles: string; focus: string[]; rounds: string[]; questions: CompanyQuestion[]; tip: string; }
const Q = (q:string,topic:string,hint:string,source:string,basis:"official"|"reported"="reported",level:"Easy"|"Medium"|"Hard"="Medium"):CompanyQuestion=>({q,topic,hint,source,basis,level});
const GFG="https://www.geeksforgeeks.org/interview-experiences/";
const BI="https://www.boardinfinity.com/company-assessments/";
export const COMPANIES: CompanyMode[] = [
{slug:"tcs",name:"TCS",category:"IT Services",roles:"Ninja / Digital / Prime via TCS NQT",focus:["NQT aptitude","Advanced coding","OOP/Java","HR panel"],tip:"NQT score decides your cadre (Prime/Digital/Ninja) before any interview — the 190-minute in-centre test is the real filter.",rounds:["TCS NQT (official): Foundation 75m + Advanced 115m incl. 90m coding, in-centre","Technical interview","Managerial + HR (often one combined panel)"],questions:[
Q("Coding: every array value repeats except one — return the lone value efficiently.","Arrays/XOR","XOR all values; pairs cancel.",GFG+"tcs-nqt-interview-experience-1/"),
Q("Explain polymorphism and abstraction using your own project code — why was each needed there?","OOP + project","One concrete code example each.",GFG+"tcs-interview-experience-on-campus-2/","reported","Easy"),
Q("Java exception handling: try/catch/finally vs throw/throws, and what OutOfMemoryError signals.","Java exceptions","Checked vs unchecked; Error vs Exception.",GFG+"tcs-nqt-interview-experience-1/"),
Q("Coding: compress a string replacing each run of repeated characters with character + count.","Strings","Single pass, count runs, handle count>9.","https://placd.in/companies/tcs"),
Q("Coding: largest sum of any contiguous subarray of fixed length k — state complexity.","Sliding window","Add entering, subtract leaving: O(n).","https://placd.in/companies/tcs"),
Q("Panel HR: willing to relocate anywhere in India and work varying shifts? Justify it.","Relocation/shifts","Plain yes + one honest reason.","https://www.tcs.com/careers/india/tcs-all-india-nqt-hiring","official","Easy")]},
{slug:"infosys",name:"Infosys",category:"IT Services",roles:"Systems Engineer / DSE / Specialist Programmer, HackWithInfy",focus:["Pseudocode","Puzzles","OOP/SQL","Coding (SP/DSE)"],tip:"SE drives live or die on pseudocode tracing; SP/DSE is a 3-problem coding bar. Know your track.",rounds:["Online assessment (SE: aptitude+pseudocode+puzzles; SP/DSE: 3 coding)","Technical interview","HR (SE often combined)"],questions:[
Q("Pseudocode drill: trace a loop/recursion snippet, predict exact output under time pressure.","Pseudocode","Paper-trace variables line by line.",GFG+"infosys-interview-experience-for-freshers/"),
Q("Why is Java platform-independent, and what does the JIT compiler do?","Java/JVM","Bytecode + JVM; JIT compiles hot paths.",GFG+"infosys-interview-experience-for-freshers/","reported","Easy"),
Q("Explain OOP with examples, then SQL on the database on your resume.","OOP + SQL","Resume-led: whatever you wrote is fair game.",GFG+"infosys-interview-experience-for-freshers/","reported","Easy"),
Q("Coding: valid bracket sequence using a stack, all three bracket types.","Stack/strings","Push openers, match closers.",GFG+"infosys-recruitment-process/"),
Q("HackWithInfy-style: medium array/graph/DP problem where test cases passed decide score.","DSA efficiency","Correct + efficient; partial credit per test.","https://www.infosys.com/careers/hackwithinfy/2026/hwi-terms-conditions.pdf","official","Hard"),
Q("HR: your academic project, your specific role, and relocation.","Project/HR","Own your slice honestly.",GFG+"infosys-interview-experience-for-freshers/","reported","Easy")]},
{slug:"wipro",name:"Wipro",category:"IT Services",roles:"Elite NLTH Project Engineer / Turbo",focus:["Aptitude","Essay writing","Coding basics","DBMS"],tip:"The 20-minute essay is a real eliminatory filter — practise structured 200-word writing.",rounds:["Online test ~128m: aptitude + essay 20m + 2 coding","Technical interview","HR (bond/relocation)"],questions:[
Q("Essay in 20 minutes (200-300 words), e.g. AI's impact on jobs — scored, eliminatory.","Essay writing","Intro, two body points, conclusion.",BI+"wipro/"),
Q("Coding: pyramid / Floyd's triangle pattern for n rows, dry-run loops aloud.","Patterns","Outer rows, inner spaces+stars.","https://www.sansal.in/interview-questions/wipro","reported","Easy"),
Q("Contrast DELETE, TRUNCATE, DROP — rows, structure, rollback, speed.","DBMS/SQL","DML vs DDL.","https://www.sansal.in/interview-questions/wipro","reported","Easy"),
Q("Coding: second-largest element without sorting.","Arrays","Single pass, track top two.",BI+"wipro/","reported","Easy"),
Q("What is a virtual function in C++, when do you need one?","C++/OOP","Runtime polymorphism via vtable.","https://www.sansal.in/interview-questions/wipro"),
Q("HR: relocation, shifts, service agreement acceptance.","Bond/HR","Know bond terms before drive.","https://prepterview.in/companies/wipro/hiring-process","reported","Easy")]},
{slug:"hcltech",name:"HCLTech",category:"IT Services",roles:"Graduate Engineer Trainee / Elite Engineers",focus:["Aptitude","Technical MCQs","Core CS","Coding"],tip:"MCQ-heavy test (technical ~30) + 2 coding — core CS breadth beats DSA depth.",rounds:["Online test ~90m: aptitude + technical MCQs + 2 coding","Technical interview","HR + documents"],questions:[
Q("MCQ: predict output of C pointer-arithmetic snippet.","C pointers","Pointer+n moves n x sizeof(type).",BI+"hcltech/"),
Q("Which structure underpins BFS and why level-order?","DSA/graphs","Queue FIFO.",BI+"hcltech/","reported","Easy"),
Q("Four OOP pillars with concrete examples.","OOP","Encapsulation, inheritance, polymorphism, abstraction.","https://interviewstorm.com/blog/hcltech-interview-process","reported","Easy"),
Q("Normalisation 1NF-3NF with a small table.","DBMS","Atomic, no partial, no transitive.","https://interviewstorm.com/blog/hcltech-interview-process"),
Q("Round-robin scheduling; thrashing and throughput collapse.","OS","Quantum; paging dominates.","https://interviewstorm.com/blog/hcltech-interview-process"),
Q("Factorial iterative vs recursive; stack usage.","Recursion","Depth = stack frames.","https://interviewstorm.com/blog/hcltech-interview-process","reported","Easy")]},
{slug:"tech-mahindra",name:"Tech Mahindra",category:"IT Services",roles:"Associate Software Engineer / GET",focus:["English essay","Spoken English","Basic coding","Core CS"],tip:"Communication tested twice — essay and Versant-style spoken test.",rounds:["Aptitude + English essay/story","Technical + psychometric + 2 coding","Spoken-English test","Short technical + HR"],questions:[
Q("200-word essay/story from picture; grammar, structure, clarity graded.","Written English","Plan 2 min, simple correct sentences.","https://www.designgurus.io/answers/detail/what-is-the-tech-mahindra-interview-process-like-round-by-round"),
Q("Coding: decimal to binary.","Number systems","Divide by 2, reverse remainders.","https://www.designgurus.io/answers/detail/what-is-the-tech-mahindra-interview-process-like-round-by-round","reported","Easy"),
Q("Rapid coding: palindrome, prime, Armstrong, swap three without temp.","Basic logic","Speed on basics.","https://interviewquestions.app/tech-mahindra/interview-experience/","reported","Easy"),
Q("OSI layers in order, each responsibility.","Networks","Physical to Application.","https://roundexa.com/blog/tech-mahindra-interview-questions","reported","Easy"),
Q("Deadlock + four necessary conditions.","OS","Mutual exclusion, hold-wait, no preemption, circular wait.","https://roundexa.com/blog/tech-mahindra-interview-questions"),
Q("Spoken drill: read aloud, repeat phrases exactly, speak 1 minute on a topic.","Versant-style","Listen once, repeat verbatim.","https://www.designgurus.io/answers/detail/what-is-the-tech-mahindra-interview-process-like-round-by-round")]},
{slug:"accenture",name:"Accenture",category:"IT Services",roles:"Associate Software Engineer / Advanced ASE",focus:["Cognitive aptitude","MS Office","Pseudocode","Communication"],tip:"MS Office and spoken communication tested alongside coding — Excel functions genuinely asked.",rounds:["Cognitive+Technical ~90m (MS Office, pseudocode, cloud/security)","Coding 2/45m","AI communication assessment","Technical + HR"],questions:[
Q("Excel: count non-empty cells? VLOOKUP vs COUNTIF?","MS Office","COUNTA; lookup vs conditional count.",BI+"accenture/","reported","Easy"),
Q("Pseudocode: nested loops with modulus — predict output.","Pseudocode","Trace passing pairs.",BI+"accenture/"),
Q("Coding: count carries adding two numbers digit by digit.","Math coding","Column addition simulation.",BI+"accenture/"),
Q("Coding: sum even-index elements divisible by k.","Arrays","Parity + divisibility.",BI+"accenture/","reported","Easy"),
Q("IaaS vs PaaS vs SaaS with real examples.","Cloud","Who manages what.","https://roundexa.com/blog/accenture-interview-questions","reported","Easy"),
Q("Communication: hear sentence once, repeat verbatim; reconstruct passage.","Listening","Memory + clear speech.",BI+"accenture/")]},
{slug:"capgemini",name:"Capgemini",category:"IT Services",roles:"Analyst / Senior Analyst (Exceller)",focus:["Cognitive games","Pseudocode","English","Coding band"],tip:"Cognitive games (grid memory, switch logic, motion) decide shortlists — practise format.",rounds:["Assessment: technical MCQs+pseudocode, English, 4 games, behavioural","Coding higher bands 2 problems","Technical","HR"],questions:[
Q("Switch Challenge game: infer symbol-permutation code fast.","Deductive logic","Accuracy first.",BI+"capgemini/"),
Q("Grid Challenge: memorise dot sequence, recall in order.","Working memory","Chunk into a path.",BI+"capgemini/"),
Q("Motion Challenge: ball to target in minimum moves.","Spatial planning","Plan backwards.",BI+"capgemini/"),
Q("Trace recursive f(n)=f(n-1)+f(n-2), n=5: value + call count.","Recursion","Draw call tree.",BI+"capgemini/"),
Q("SQL duplicate records with GROUP BY/HAVING explained.","SQL","HAVING COUNT>1.",BI+"capgemini/"),
Q("Coding: second-smallest in one pass (band-deciding).","Arrays","Track smallest two.","https://www.capgemini.com/in-en/careers/join-capgemini/interview-tips/","official","Easy")]},
{slug:"cognizant",name:"Cognizant",category:"IT Services",roles:"GenC / GenC Pro / GenC Next",focus:["Communication first","Automata Fix","SQL/Java clusters","Aptitude"],tip:"Communication often before coding; GenC coding is debugging (Automata Fix).",rounds:["Communication assessment","Aptitude","Technical/coding by cluster (Automata Fix)","Technical + HR on Superset"],questions:[
Q("Read aloud, repeat audio once, unjumble, short story — eliminatory some drives.","Spoken English","Clear complete sentences.","https://prepterview.in/companies/cognizant/hiring-process"),
Q("Letter-position coding rule applied to new word.","Coding-decoding","Find shifts first.","https://www.sansal.in/interview-questions/cognizant","reported","Easy"),
Q("Automata Fix: fix 2-3 buggy programs, all tests pass in 20-30m.","Debugging","One wrong line each.","https://prepterview.in/companies/cognizant/hiring-process"),
Q("Abstract class vs interface in Java — when each?","OOP/Java","Shared code vs capability.","https://www.sansal.in/interview-questions/cognizant","reported","Easy"),
Q("ACID via bank transfer; what breaks without each?","DBMS","Atomicity, consistency, isolation, durability.","https://www.sansal.in/interview-questions/cognizant"),
Q("SQL joins live, then redo program without built-in first used.","SQL + coding","Join row counts cold.",BI+"cognizant/")]},
{slug:"amazon",name:"Amazon",category:"Product & SaaS",roles:"SDE Intern / SDE-1",focus:["DSA","Leadership Principles","Workstyles"],tip:"Every round pairs DSA with Leadership Principles in STAR — prepare 6 stories with numbers.",rounds:["OA ~90m: 2 coding + workstyles survey","Technical 1: DSA + LP","Technical 2: DSA + project + deeper LP"],questions:[
Q("Pick exactly two packages filling truck capacity after reserving buffer space.","Two-sum variant","Hash complements.",GFG+"amazon-interview-experience-for-sde-internship-on-campus-2022/"),
Q("Track product sales: update sales, list current top-N trending.","Heap increase-key","Heap + index map.",GFG+"amazon-interview-experience-for-6-month-sde-internship/","reported","Hard"),
Q("Tree lock/unlock: node changes only if no ancestor/descendant locked; augment fields.","Tree design","Locked ancestor/descendant counts.",GFG+"amazon-interview-experience-for-6-month-sde-internship/","reported","Hard"),
Q("Infer alien-language character order from sorted dictionary.","Topological sort","Edges from first differing char.",GFG+"amazon-interview-experience-for-sde-1-6-months-internship-on-campus/"),
Q("Join strings, cost = sum of lengths; cheapest total to one string.","Greedy heap","Always join two shortest.",GFG+"amazon-interview-experience-for-sde-1-6-months-internship-on-campus/"),
Q("STAR: owned a problem outside scope, or metrics disagreed with anecdotes — name the LP.","Ownership/Dive Deep","Situation, action, measurable result.","https://www.aboutamazon.in/about-us/leadership-principles","official")]},
{slug:"microsoft",name:"Microsoft",category:"Product & SaaS",roles:"SDE Intern / SDE (IDC)",focus:["DSA runnable code","Trees/linked lists","CS fundamentals","Projects"],tip:"Code must run; explain before coding, state complexity, test aloud.",rounds:["OA 2 coding 60-90m","Technical 1: live DSA","Technical 2: projects + fundamentals + behavioural"],questions:[
Q("Print nodes exactly K edges from target in binary tree, runnable code.","Trees BFS","Parent map + BFS.","https://codinzhub.com/blog/guides/microsoft/software-engineer-intern"),
Q("K pairs with largest sums from two sorted arrays, no full enumeration.","Heap expansion","Max-heap seeded with best pair.","https://codinzhub.com/blog/guides/microsoft/software-engineer-intern"),
Q("Bracket string with wildcards balanced? Then merge overlapping intervals.","Greedy + intervals","Track possible open range.","https://codinzhub.com/blog/guides/microsoft/software-engineer-intern"),
Q("Merge array to one element, merge cost = sum; minimise total.","Greedy heap OA","Huffman pattern.","https://codinzhub.com/blog/guides/microsoft/software-engineer-intern"),
Q("Implement LRU cache; extend to parking-lot/elevator class design.","LLD","HashMap + doubly linked list.",BI+"microsoft/"),
Q("Virtual memory end-to-end + toughest-bug story from your project.","OS + project","Paging, TLB, page faults.",GFG+"microsoft-interview-experience-for-swe-intern-oa/amp/")]},
{slug:"google",name:"Google",category:"Product & SaaS",roles:"STEP / SWE Intern / SWE",focus:["Hard DSA","Plain-doc coding","Follow-up reframes","Googleyness"],tip:"No compiler, problem changes mid-round — think aloud, edge cases, complexity first.",rounds:["Resume screen / OA 2 hard in 60m (SWE)","Technical x2-4, 45m plain doc","Googleyness + hiring committee"],questions:[
Q("Re-root tree optimally; XOR one subtree with k to maximise total.","Tree DP OA","DP per subtree, re-root gains.","https://codinzhub.com/blog/guides/google/software-engineer-intern","reported","Hard"),
Q("Delete exactly one element so array splits into equal-sum contiguous parts.","Prefix sums","Prefix/suffix around deletion.","https://www.fastprep.io/experience/google-india-swe-intern-interview-questions-8-experiences-zn7i4kukc7","reported","Hard"),
Q("Minimum-cost edge cuts so root reaches no leaf.","Weighted tree DP","Cut edge vs cut below.","https://www.fastprep.io/experience/google-india-swe-intern-interview-questions-8-experiences-zn7i4kukc7","reported","Hard"),
Q("N people remember subsequences of one hidden array — exists? reconstruct.","Topological sort","Order constraints graph.",GFG+"google-interview-experience-swe-fte-on-campus-2024/","reported","Hard"),
Q("Minimum-water 3x3 block in NxM grid; follow-up no-zero 3x3 in O(1) extra.","2D prefix sums","Prefix sums; sliding zero count.",GFG+"google-interview-experience-swe-fte-on-campus-2024/"),
Q("How do you use AI/LLMs, what when output is wrong? + ambiguity story.","AI-use/Googleyness","Verify, don't blindly ship.","https://www.google.com/about/careers/applications/candidate-prep/swe","official")]},
{slug:"adobe",name:"Adobe",category:"Product & SaaS",roles:"Product/SWE Intern to MTS-1",focus:["DSA","Projects","OS/OOP","Puzzles/LLD"],tip:"One conversational round mixes DSA, projects, OS/OOP depth — approach over speed.",rounds:["OA 2 coding + CS MCQs","Technical: DSA + projects + OS/OOP + puzzle","Hiring manager values"],questions:[
Q("Max stock profit, at most two transactions; extend from one/unlimited.","DP state machine","States: hold/sold x transactions.","https://www.fastprep.io/experience/adobe-intern-round-1-questions-18-experiences-part-1-of-2-551i19rnui"),
Q("First shared node of two singly linked lists, optimise approaches.","Linked lists","Length align, walk together.",GFG+"adobe-interview-experience-5-rounds/"),
Q("Minimum adjacent swaps to balance bracket string.","Greedy/stack","Track imbalance positions.","https://www.fastprep.io/experience/adobe-product-intern-interviews-15-experiences-part-3-of-4-3df5vl2kuw"),
Q("Binary tree diameter, paired with trivial array scan for pace.","Tree DFS","Height + best path.", "https://www.fastprep.io/experience/adobe-product-intern-interviews-15-experiences-part-3-of-4-3df5vl2kuw"),
Q("Virtual memory, semaphores/locks, dangling pointers, memory leaks in C++.","OS/OOP","Definitions + failure examples.",GFG+"adobe-interview-experience-on-campus-for-internship/"),
Q("Design multi-lift classes + allocation minimising wait, tie-breaks included.","LLD","Direction-aware nearest lift.",GFG+"adobe-interview-experience-5-rounds/")]},
{slug:"salesforce",name:"Salesforce",category:"Product & SaaS",roles:"Futureforce Intern / AMTS",focus:["CodePair tests","OOP/LLD","DSA","Values"],tip:"CodePair tests must pass; LRU-to-LFU OOP extension is a signature round.",rounds:["HackerRank OA 3 coding 90-100m","Technical DSA CodePair","OOP/LLD or fundamentals","Hiring manager onsite"],questions:[
Q("K-th largest unsorted; heap vs quickselect under streaming.","Selection","Heap O(n log k).","https://interviewexperiences.in/experience/salesforce/salesforce-amts-interview-experience-india-pool-campus-hiring"),
Q("Minutes until all oranges rot, 4-neighbour spread, or -1.","Multi-source BFS","Level-order BFS.","https://interviewexperiences.in/experience/salesforce/salesforce-amts-interview-experience-india-pool-campus-hiring"),
Q("LRU cache as production classes, extend live to LFU.","OOP/LLD","Clean interfaces, tests.","https://interviewexperiences.in/experience/salesforce/salesforce-amts-interview-experience-india-pool-campus-hiring","reported","Hard"),
Q("Smallest substring containing every character of T.","Sliding window","Expand/shrink with counts.",BI+"salesforce/"),
Q("Fewest coins for amount + connected provinces count (OA pair).","DP + graph","Coin DP; BFS/DFS components.",BI+"salesforce/"),
Q("DBMS indexing/normalisation + multi-tenancy isolation design.","DBMS/platform","Tenant id everywhere, isolation layers.",BI+"salesforce/")]},
{slug:"oracle",name:"Oracle",category:"Product & SaaS",roles:"Project Intern / ASE",focus:["SQL","REST/API","CN/OS/DBMS breadth","Resume depth"],tip:"Breadth over DSA depth — SQL, networks, OS and resume-digging dominate.",rounds:["OA coding + MCQ sections (SQL/REST/CN/OS/DBMS)","Technical 1-2: projects + simpler DSA + fundamentals","Managerial + HR"],questions:[
Q("SQL: delivery staff with at least two orders above a threshold.","SQL HAVING","GROUP BY + HAVING COUNT/SUM.",GFG+"oracle-interview-experience-for-associate-software-developer-intern-fte/"),
Q("Why IPv4 everywhere despite IPv6? Walk TLS handshake + CA/PKI.","Networks","NAT, cost, compatibility; cert chain.",GFG+"oracle-interview-experience-for-associate-software-developer-intern-fte/"),
Q("Paging replacement; preemptive vs non-preemptive scheduling, why both.","OS","FIFO/LRU; responsiveness vs throughput.",GFG+"oracle-interview-experience-for-associate-software-developer-intern-fte/"),
Q("Even n: first prime pair summing to n (OA also API + SQL items).","Number theory OA","Sieve + pair search.",GFG+"oracle-interview-experience-for-summer-internship-2022/"),
Q("Design parking-lot/library: classes, schema, storage.","LLD + DB","Entities, relations, indexes.","https://jugaldb.github.io/faang-interview-prep/companies/oracle/"),
Q("SQL joins + second-highest query; indexing; process vs thread.","SQL/DBMS/OS","Window functions; shared memory.","https://jugaldb.github.io/faang-interview-prep/companies/oracle/")]},
{slug:"sap",name:"SAP",category:"Product & SaaS",roles:"SAP Labs Intern / Associate Developer",focus:["OOP output prediction","DBMS","OS","Resume language"],tip:"Theory breadth over DSA — C++/Java output prediction and 'what does SAP do' matter.",rounds:["Online test coding/MCQs","Technical 1: OOP depth + output prediction","Technical 2: pointers, DBMS, resume language","HR: why SAP/ERP"],questions:[
Q("Count bit flips converting A to B (OA).","Bit manipulation","Popcount of A xor B.",GFG+"sap-labs-india-interview-experience-for-internship-on-campus/","reported","Easy"),
Q("Simulate LRU page replacement, count faults (OA).","OS simulation","Ordered set of frames.",GFG+"sap-labs-india-interview-experience-for-internship-on-campus/"),
Q("Virtual vs pure virtual; predict output of snippets incl. syntax error.","C++ OOP","Vtable dispatch rules.",GFG+"sap-labs-india-interview-experience-for-internship-on-campus/"),
Q("Delete value K from singly/doubly/circular lists; infix to postfix.","Lists + stack","Edge cases: head, tail, single.",GFG+"sap-labs-india-interview-experience-for-internship-on-campus/"),
Q("Normalisation 1NF-3NF, denormalisation; second-highest salary join.","DBMS/SQL","Trade read speed vs redundancy.",GFG+"sap-labs-internship-interview-experience-1/"),
Q("Schema for one-to-one notifications; JS hoisting if on resume.","DB design","Unique constraints; var/function hoisting.",GFG+"sap-interview-experience-set-27-campus-internship/")]},
{slug:"atlassian",name:"Atlassian",category:"Product & SaaS",roles:"SDE Intern / Graduate SDE",focus:["Code design extension","Clean tested code","Values veto","DSA OA"],tip:"Code-design requirements keep growing; values round can veto strong coding.",rounds:["OA 2-4 coding ~90m","Coding: data structures (own IDE)","Coding: code design, extend live","Values + manager, hiring committee"],questions:[
Q("Per-user rate limiter, extend to per-tenant quotas, pluggable algorithm, shared store.","Code design","Sliding window; interface for strategy.","https://codifylern.in/guides/atlassian-preparation-guide","reported","Hard"),
Q("Snake game with clean classes/tests, then absorb a new rule.","Code design","Deque body, collision set.","https://www.cuelyte.com/interview-questions/atlassian"),
Q("Election ranking with dynamic vote updates + tie-breakers, unit tests.","Data structures","Counts + ordered ranking.","https://www.jobvora.in/interviews/atlassian-sde-2-interview-experience-bengaluru"),
Q("Count bitonic subsequences; OA variant min cost to make array distinct.","DP/greedy OA","LIS both directions.","https://jugaldb.github.io/faang-interview-prep/companies/atlassian/","reported","Hard"),
Q("STAR: honest feedback hard to hear, or pushed back with data.","Values: open, no bullshit","Respectful candour, outcome.","https://www.atlassian.com/company/careers/resources/interviewing/engineering","official"),
Q("STAR: customer-first trade-off; changed something not working.","Values","User impact over convenience.","https://www.atlassian.com/company/careers/resources/interviewing/engineering","official")]},
{slug:"zoho",name:"Zoho",category:"Product & SaaS",roles:"Member Technical Staff",focus:["C/Java output","Console apps","Logic from scratch","OOP/SQL"],tip:"Multi-hour staged console application, no framework crutches — build logic yourself.",rounds:["Written: aptitude + C/Java output","Basic programming 5-7 problems","Advanced programming: staged console app","Technical + HR"],questions:[
Q("Predict output: pre/post increments of same variable in one C expression.","C output","Sequence points, UB awareness.",BI+"zoho/"),
Q("Trace pointer arithmetic through 2D array, which element accessed?","C pointers","Row-major offset math.",BI+"zoho/"),
Q("Expand compressed text: character + possibly multi-digit repeat count.","String parsing","Parse digits greedily.","https://placd.in/companies/zoho"),
Q("Rearrange: odd-position values descend, even-position ascend.","Array sorting","Extract, sort, refill.","https://placd.in/companies/zoho"),
Q("Console task manager through successive requirements, ending file save/reload.","Console app","Modular classes, persistence.",BI+"zoho/","reported","Hard"),
Q("Console tax system: admin/taxpayer flows, slabs, registration, records.","Console app","Roles, validation, storage.","https://portlumeai.com/companies/zoho-software-engineer","reported","Hard")]},
{slug:"freshworks",name:"Freshworks",category:"Product & SaaS",roles:"SDE Intern / SDE",focus:["DSA","SaaS product design","SQL","Ownership"],tip:"Support-product domain design (tickets, SLA, tenants) appears alongside DSA.",rounds:["OA 2-4 DSA","Technical 1-2 DSA/design/fundamentals","Hiring manager","HR"],questions:[
Q("Longest contiguous segment summing to target, prefix sums.","Hashing","Earliest prefix index map.",BI+"freshworks/"),
Q("Cache O(1) read/write with LRU eviction.","DS design","Map + doubly linked list.",BI+"freshworks/"),
Q("API limiter with separate quotas per SaaS tenant.","LLD/design","Per-tenant token buckets.","https://systemcraft.in/companies/freshworks"),
Q("Assign support tickets across three time zones; routing + escalation.","Product design","Business hours, priority, SLA.","https://heynatively.com/companies/freshworks"),
Q("SLA countdown advancing only during business hours.","Class modelling","Calendar-aware elapsed time.","https://heynatively.com/companies/freshworks"),
Q("SQL: agents with >10 unresolved tickets older than a day.","SQL","WHERE + GROUP BY + HAVING.","https://heynatively.com/companies/freshworks","reported","Easy")]},
{slug:"flipkart",name:"Flipkart",category:"Fintech & E-commerce",roles:"SDE Intern / SDE-1 (GRiD)",focus:["Machine coding","DSA","LLD","Design"],tip:"Official process: machine coding is 15m clarify + 90m code + 15m discuss — working extensible code wins.",rounds:["Exploratory + technical phone screen (official)","Online coding ~90m (campus reported)","Machine coding 90m (official)","DSA + design/culture rounds"],questions:[
Q("Sorted array with negatives: squares in sorted order, pseudocode two pointers first.","Two pointers","Compare absolute ends.","https://codinzhub.com/blog/guides/flipkart/software-engineer"),
Q("Pick exactly k from either end maximising sum; repeated picks, no extra storage.","Greedy/DP","Window of k consecutive kept.","https://codinzhub.com/blog/guides/flipkart/software-engineer"),
Q("Binary matrix rows sorted: row with most ones, beat full scan.","Binary search","First-one index per row.","https://codinzhub.com/blog/guides/flipkart/software-engineer"),
Q("Machine coding: expense-sharing app, simplify who owes whom.","LLD","Net balances, greedy settle.",BI+"flipkart/","reported","Hard"),
Q("Machine coding: snake-and-ladder, extensible board/dice/players.","LLD","Config-driven rules.",BI+"flipkart/"),
Q("Median of continuously arriving stream.","Heaps","Two heaps balanced.",BI+"flipkart/")]},
{slug:"swiggy",name:"Swiggy",category:"Fintech & E-commerce",roles:"SDE Intern / SDE-1",focus:["DSA OA","Machine coding","Food-tech LLD"],tip:"Delivery-domain LLD (partner matching, order tracking) is signature.",rounds:["OA 2-3 DSA 70-90m","DSA interview","Machine coding/LLD","Hiring manager + HR"],questions:[
Q("Sliding-window maximum / constrained substring under OA time.","Sliding window","Deque monotonic.",BI+"swiggy/"),
Q("Time for signal to reach every node, weighted network.","Dijkstra","Min-heap distances.",BI+"swiggy/"),
Q("Integer nth root via searching answer space.","Binary search answer","Monotonic predicate.",BI+"swiggy/"),
Q("Shopping cart: item changes, checkout, interchangeable discount rules.","Strategy pattern","Discount as strategy objects.",BI+"swiggy/"),
Q("Match delivery partners to orders: VIP priority + partner ratings.","Domain LLD","Scoring + assignment rules.",BI+"swiggy/","reported","Hard"),
Q("Order tracking + restaurant rating flows design.","Domain LLD","State machine, rating aggregation.",BI+"swiggy/")]},
{slug:"zomato",name:"Zomato",category:"Fintech & E-commerce",roles:"SDE Intern / SDE-1 (Eternal)",focus:["DSA","Schema/API design","Food-domain LLD","Ownership"],tip:"Schema and API design for ordering flows sits beside DSA.",rounds:["OA 2-3 DSA","Technical DSA + projects","Machine coding/LLD/schema","Managerial/VP"],questions:[
Q("Fewest swaps to sort permutation 1..n.","Cycles","Cycle length-1 swaps.",BI+"zomato-eternal/"),
Q("Promo banner shown limited times in window: data model + scheduling.","Schema/logic","Counters, expiry, per-user caps.",BI+"zomato-eternal/"),
Q("Customer + restaurant-manager ordering flows: APIs, payloads, tables.","API/schema","Order lifecycle states.",BI+"zomato-eternal/"),
Q("Pizza menu: size, crust, toppings independently configurable.","Relational modelling","Variant + addon tables.",BI+"zomato-eternal/"),
Q("New dish price between 1/3 and 2/3 points of merchant prices.","Sorting/heaps","Order statistics.",BI+"zomato-eternal/"),
Q("Bulk notifications push/SMS/email, provider rate limits, priorities.","Notification design","Queues per channel, backoff.","https://portlumeai.com/companies/zomato-software-engineer","reported","Hard")]},
{slug:"razorpay",name:"Razorpay",category:"Fintech & E-commerce",roles:"SDE Intern / SDE-1",focus:["DSA","Payments/DBMS","Auth security","Machine coding"],tip:"Payment correctness: ACID, JWT, concurrency on last-slot races.",rounds:["OA 3 DSA + CS MCQs","Technical/machine coding","Hiring manager"],questions:[
Q("Medium sliding-window, brute to optimal, edge cases tested.","Sliding window","Invariant + shrink condition.",BI+"razorpay/"),
Q("ACID through payment transaction; dirty reads and isolation.","DBMS/fintech","Isolation levels trade-offs.",BI+"razorpay/"),
Q("JWT auth flow, token storage, salted password hashing cost.","Auth/security","Short-lived access, httpOnly refresh.",BI+"razorpay/"),
Q("Working expense splitter, clean modules, extensible settlement.","Machine coding","Validation + settle algorithm.","https://codemia.io/guides/razorpay-software-engineer"),
Q("Card validation + PIN auth, invalid-input handling.","Fintech LLD","Luhn, lockout rules.","https://portlumeai.com/companies/razorpay-software-engineer"),
Q("99/100 survey slots filled, two submit last simultaneously — one succeeds.","Concurrency","Atomic counter / unique constraint.","https://portlumeai.com/companies/razorpay-software-engineer")]},
{slug:"cred",name:"CRED",category:"Fintech & E-commerce",roles:"SDE Intern / SDE-1",focus:["Machine coding","Codebase extension","Design taste","Product thinking"],tip:"Extend existing code cleanly; craft and edge cases scored.",rounds:["Take-home/machine coding","DSA/LLD","System design","Leadership/culture bar-raiser"],questions:[
Q("Extend event codebase: latency/throughput/error rate per range, extensible to percentiles.","Codebase extension","Aggregation abstraction.",BI+"cred/","reported","Hard"),
Q("In-memory key-value store with TTL expiry.","LLD","Lazy + active expiry.",BI+"cred/"),
Q("Rule engine: credit-score + spending-threshold conditions.","Fintech LLD","Composable predicates.",BI+"cred/"),
Q("LFU cache, thread-safe operations.","Cache design","Freq buckets + locking.",BI+"cred/","reported","Hard"),
Q("Group expenses: minimum transfers to settle all balances.","Backtracking","Net balances, DFS settle.",BI+"cred/","reported","Hard"),
Q("Why restrict CRED to high credit-score users? Product reasoning.","Product thinking","Trust, affluence, rewards economics.","https://prepflix.co.in/blogs/cred-interview-preparation-india.html")]},
{slug:"phonepe",name:"PhonePe",category:"Fintech & E-commerce",roles:"SDE Intern / SDE-1",focus:["DP/graph OA","Hard DSA","UPI/idempotency"],tip:"OA is DP/tree/graph heavy — digit DP and tree DP reported.",rounds:["OA 3-4 DSA 80-90m","Technical 1 live DSA","Technical 2/machine coding","Hiring manager/HR"],questions:[
Q("Count numbers formed selecting digits in order exceeding a bound.","Digit DP","Tight flag DP.",BI+"phonepe/","reported","Hard"),
Q("Fewest cameras so every tree node monitored by self/parent/child.","Tree DP","Greedy post-order states.",BI+"phonepe/","reported","Hard"),
Q("Minutes for infection to spread whole tree from one node.","Tree BFS","Parent map + BFS levels.",BI+"phonepe/"),
Q("Shortest grid route collecting all keys before exit.","BFS bitmask","State = cell + key mask.",BI+"phonepe/","reported","Hard"),
Q("Chain up to 20 pairs maximising sum of second values.","Bitmask DP","DP over subsets.",BI+"phonepe/","reported","Hard"),
Q("Payment-status service: repeats must not duplicate transactions.","Idempotency","Idempotency key + state machine.","https://unstop.com/blog/phonepe-recruitment-process/amp")]},
{slug:"deloitte",name:"Deloitte",category:"Consulting & Banks",roles:"US-India Analyst / Associate Analyst",focus:["Sectional aptitude","Communication test","SQL","Situational"],tip:"Sectional-timed test, no back-navigation; spoken-English retell in some drives.",rounds:["Online assessment sectional-timed","Communication test (some drives)","Technical interview","HR/fit"],questions:[
Q("Listen to 45-second business passage, retell without adding facts.","Communication","Structure: who, what, outcome.",BI+"deloitte-usi/"),
Q("Workers finish job in 12 and 18 days; with third, 6 days. Third alone?","Quant aptitude","Rates add: 1/6-1/12-1/18.",BI+"deloitte-usi/"),
Q("SQL second-highest distinct salary; extend join departments.","SQL","Dense rank / subquery.",BI+"deloitte-usi/"),
Q("Spot unauthorised access in logs; first 2-3 tool categories?","Cyber/USI","SIEM, IAM logs, EDR.",BI+"deloitte-usi/"),
Q("Teammate leaves 2 days before client deadline, lead unavailable: first 4 hours STAR.","Situational","Prioritise, communicate, re-plan.",BI+"deloitte-usi/"),
Q("Why USI service line over product firm? Location/shift openness?","HR fit","Specific service-line reason.","https://www.deloitte.com/ui/en/careers/join-deloitte/students.html","official","Easy")]},
{slug:"pwc",name:"PwC",category:"Consulting & Banks",roles:"Acceleration Centers Associate / Tech Consulting",focus:["Aptitude + tech MCQs","SQL/coding","GD/guesstimate","Client judgement"],tip:"Launchpad campus: test, sometimes GD, 1-3 technical rounds.",rounds:["Online test aptitude + technical MCQs","GD (some campuses)","Technical interview(s)","Partner/managerial + HR"],questions:[
Q("Count/list subsequences summing to K; negatives change approach how?","Coding","Backtracking; prefix+hash for count.",BI+"pwc-acceleration-centers-india/"),
Q("SQL most frequent salary; top three frequencies with ties explicit.","SQL","Group, rank frequencies.",BI+"pwc-acceleration-centers-india/"),
Q("Remove every leaf from BST one pass; root becoming leaf mid-process?","Trees","Post-order rebuild.",BI+"pwc-acceleration-centers-india/"),
Q("Linked-list cycle entry node, O(1) extra space.","Linked list","Floyd tortoise-hare.",BI+"pwc-acceleration-centers-india/"),
Q("GD: always-on internet helps entry-level client work vs harms focus/security — both sides, 3 points.","GD","Structured pros/cons.",BI+"pwc-acceleration-centers-india/"),
Q("Guesstimate annual India laptop sales: households, students, enterprises; sanity-check.","Case estimation","Segment, multiply, cross-check.",BI+"pwc-acceleration-centers-india/")]},
{slug:"ey",name:"EY",category:"Consulting & Banks",roles:"EY GDS Technology Analyst",focus:["Aptitude","2 coding","SQL/OOP resume-led","Spoken English"],tip:"Resume-driven technical + heavily weighted spoken English.",rounds:["Online aptitude proctored","Coding 2 easy-medium","Technical resume-led","Managerial/HR"],questions:[
Q("Join employees/departments/locations; departments beating company average salary.","SQL","Join + HAVING avg subquery.","https://keeter-ai.com/blog/ey-gds-recruitment-process"),
Q("On paper: primality + binary search, prove O(log n), mid overflow.","Coding basics","Mid = lo+(hi-lo)/2.","https://keeter-ai.com/blog/ey-gds-recruitment-process","reported","Easy"),
Q("Compile vs run-time polymorphism from your project; JVM platform point.","OOP/Java","Overload vs override.","https://keeter-ai.com/blog/ey-gds-recruitment-process"),
Q("Partition negatives before non-negatives in-place; stability requirement?","Coding","Two pointers unstable; stable needs buffer.","https://keeter-ai.com/blog/ey-gds-recruitment-process"),
Q("Client insists on technically worse approach: push back with data, keep relationship.","Situational","Options, trade-offs, recommendation.","https://keeter-ai.com/blog/ey-gds-recruitment-process"),
Q("Rate technical depth /10 with evidence; relocation/shifts; why EY GDS — under 2 minutes.","HR","Honest number, proof points.","https://keeter-ai.com/blog/ey-gds-recruitment-process","reported","Easy")]},
{slug:"kpmg",name:"KPMG",category:"Consulting & Banks",roles:"Analyst (Digital Trust/Risk/Advisory) / KGS",focus:["Assessment","GD","Case study","Practice-specific tech"],tip:"Practice decides content — Digital Trust asks infosec/OSI, others SQL/Python/risk.",rounds:["Online assessment 60-90m","Group discussion","Case study (some drives)","Technical/project panels + HR"],questions:[
Q("Digital Trust: attack per OSI layer; monitor which first for a bank, justify.","Infosec","Threat per layer, detection point.","https://www.mentari.in/interview/kpmg"),
Q("SQL departments with zero employees; latest joiner over a year ago.","SQL","Left join, max date filter.","https://www.mentari.in/interview/kpmg"),
Q("Risk assessment: bank core migration to cloud, testable control per top threat.","Case/risk","Threat, control, test evidence.","https://www.mentari.in/interview/kpmg"),
Q("Project cross-questioned twice: what could you not rebuild alone, teammate owned what?","Project depth","Honest ownership split.","https://www.mentari.in/interview/kpmg"),
Q("GD/case: AI fraud detection vs core modernisation first for mid-size bank?","GD/case","Pros, risks, decision rule.","https://www.fundocareer.com/blog/interview-guides/kpmg-interview-questions-2026"),
Q("Five days office + client deadlines: plain yes/no, reconcile masters/relocation plans.","HR","No contradictions.","https://www.mentari.in/interview/kpmg","reported","Easy")]},
{slug:"goldman-sachs",name:"Goldman Sachs",category:"Consulting & Banks",roles:"Engineering Analyst / Summer Analyst",focus:["HackerRank DSA+debugging","CoderPad","Superday","SE practices"],tip:"Official HackerRank: DSA 30m + Engineering diagnostics 45m; Superday lineup hidden.",rounds:["HackerRank assessment (official format)","HireVue (many divisions)","CoderPad live screen","Superday 2-5 interviews"],questions:[
Q("Grid DP max value moving right/up/diagonal; moves change, re-derive live.","DP","Recurrence from predecessors.","https://dsa.shootingspeed.com/articles/goldman-sachs-interview-experience"),
Q("Connected land regions iterative; extend multi-source spread timing.","Graph BFS","Explicit stack/queue.","https://dsa.shootingspeed.com/articles/goldman-sachs-interview-experience"),
Q("Trapping rain water as snowpack between buildings, two-pointer invariant.","Two pointers","Left/right max bounds.","https://dsa.shootingspeed.com/articles/goldman-sachs-interview-experience"),
Q("LRU then LFU cache for transactions; write-through vs back, thread safety.","Design","Eviction + consistency.","https://dsa.shootingspeed.com/articles/goldman-sachs-interview-experience","reported","Hard"),
Q("HashMap collisions; constant hashCode breaks what? ConcurrentHashMap guarantees.","Java internals","Buckets degrade to list/tree.","https://dsa.shootingspeed.com/articles/goldman-sachs-interview-experience"),
Q("Overhear colleague will miss promotion/raise: do, don't do, why?","Behavioural","Confidentiality, no gossip.","https://dsa.shootingspeed.com/articles/goldman-sachs-interview-experience")]},
{slug:"jpmorgan",name:"JPMorgan Chase",category:"Consulting & Banks",roles:"Software Engineer Program via Code for Good",focus:["HackerRank 2 coding","HireVue filter","Hackathon build","OOP/DP direct drive"],tip:"HireVue reported highest-elimination; Code for Good judges working team product.",rounds:["HackerRank 2 problems","HireVue 2 behavioural","Code for Good hackathon","Direct drive: technical + HR"],questions:[
Q("Next lexicographic permutation in-place; duplicates/descending proof.","Arrays","Pivot, swap, reverse suffix.","https://www.mentari.in/interview/jp-morgan"),
Q("Target coordinate reachable under move rules? Shortest sequence.","BFS","State graph shortest path.","https://www.mentari.in/interview/jp-morgan"),
Q("HireVue drill: difficulty/failure overcome, 30s prep, 2 min, one retake.","Behavioural","STAR tight, timed.","https://www.mentari.in/interview/jp-morgan"),
Q("Model lift system as classes/interfaces only; three lifts, shared call button.","OOP design","Dispatcher, state, requests.","https://www.mentari.in/interview/jp-morgan"),
Q("Partition string into palindromic pieces, minimum cuts; DP state.","DP","Palindrome table + cuts DP.","https://www.mentari.in/interview/jp-morgan","reported","Hard"),
Q("Charity volunteer scheduling by Sunday: MVP scope, accept login/roles addition?","Hackathon scoping","Core flow first, cut auth.","https://www.mentari.in/interview/jp-morgan")]},
{slug:"morgan-stanley",name:"Morgan Stanley",category:"Consulting & Banks",roles:"Technology Analyst / Summer Analyst",focus:["Debugging section","Aptitude + coding","Rapid SQL","Core values"],tip:"Sectional OA with debugging sprint; rapid SQL in technical round.",rounds:["OA sectional: debugging + aptitude + coding","Technical 1 DSA + rapid SQL","Technical 2/managerial + puzzle/design","HR values"],questions:[
Q("Max stock profit at most K transactions; DP state, space optimise.","DP","Hold/cash per transaction.",BI+"morgan-stanley/","reported","Hard"),
Q("Debugging sprint: 7 snippets sign/off-by-one bugs in 20m, name bug class first.","Debugging","Read tests, spot pattern.",BI+"morgan-stanley/"),
Q("Local array + unconditional self-call: stack growth under 2MB, failure mode.","Memory/OS","Frame size x depth = overflow.",BI+"morgan-stanley/"),
Q("Rapid SQL: joins/group-by/nth-highest; trader largest vs average trade.","SQL","Window/correlated subquery.",BI+"morgan-stanley/"),
Q("Justify MongoDB vs SQL in project; polymorphism in schema design?","DB choice","Access patterns decide.",BI+"morgan-stanley/"),
Q("One month left: ship late or buggy? Answer via core values, non-negotiable value.","HR values","Integrity/quality trade-off.","https://www.morganstanley.com/people-opportunities/students-graduates/resources/interview-preparation.html","official")]}
];
for (const c of COMPANIES) {
  const extra = IT_EXTRA[c.slug] ?? PRODUCT_EXTRA[c.slug] ?? FINTECH_EXTRA[c.slug] ?? CONSULTING_EXTRA[c.slug] ?? [];
  c.questions.push(...extra);
}
export const COMPANY_CATEGORIES = ["All","IT Services","Product & SaaS","Fintech & E-commerce","Consulting & Banks"] as const;

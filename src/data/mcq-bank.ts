/**
 * Original MCQ practice items written for PlacementPrep India, matched to the
 * MCQ-style topic prompts in the company question banks. Each item is a real
 * question with four options, one correct key and a short explanation —
 * no user-filled options, no copied exam questions.
 */
export interface McqItem {
  match: string; // lowercase substring of the bank prompt
  stem: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  explain: string;
}

export const MCQ_BANK: McqItem[] = [
  { match: "predict output of c pointer-arithmetic", stem: "int a[] = {10, 20, 30}; int *p = a; What does *(p + 1) print?", options: ["10", "20", "30", "Address of a[1]"], answer: 1, explain: "p points to a[0]; p+1 advances by one int, so *(p+1) is a[1] = 20." },
  { match: "correctly punctuated sentence", stem: "Choose the correctly punctuated sentence with correct subject–verb agreement.", options: ["The list of items are on the table.", "The list of items is on the table.", "The list, of items, are on the table.", "The list of items were on the table."], answer: 1, explain: "The subject is 'list' (singular), so the verb is 'is'; the phrase 'of items' does not change it." },
  { match: "post/pre-increment", stem: "int x = 5; int y = x++ + 10; What are x and y after this?", options: ["x=5, y=15", "x=6, y=15", "x=6, y=16", "x=5, y=16"], answer: 1, explain: "Post-increment uses the old value 5 in the expression (y=15), then x becomes 6." },
  { match: "size of int/char/pointer", stem: "On a typical 64-bit system, what is sizeof(char*) and sizeof(int)?", options: ["4 and 4", "8 and 4", "8 and 8", "4 and 8"], answer: 1, explain: "Pointers are 8 bytes on 64-bit; int stays 4 bytes on all common platforms." },
  { match: "which sorting algorithm is stable", stem: "Which sort is stable, and what is its worst-case time?", options: ["Quick sort, O(n log n)", "Merge sort, O(n log n)", "Heap sort, O(n²)", "Selection sort, O(n log n)"], answer: 1, explain: "Merge sort keeps equal elements in order (stable) and is O(n log n) even in the worst case." },
  { match: "binary search precondition", stem: "Binary search requires the array to be… and the overflow-safe mid is…", options: ["Unsorted; (low+high)/2", "Sorted; low + (high-low)/2", "Sorted; (low*high)/2", "Rotated; low + high/2"], answer: 1, explain: "Binary search needs sorted data; low + (high-low)/2 avoids overflow of low+high." },
  { match: "string concatenation and + operator", stem: "In Java, what does System.out.println(1 + 2 + \"3\" + 4 + 5); print?", options: ["12345", "3345", "15", "3345 with spaces"], answer: 1, explain: "Left to right: 1+2=3 (numeric), then \"3\" makes it string concatenation: 33, 334, 3345." },
  { match: "data structure for undo, bfs", stem: "Best structures for undo, BFS traversal, and priority scheduling respectively?", options: ["Queue, stack, heap", "Stack, queue, heap", "Heap, queue, stack", "Stack, heap, queue"], answer: 1, explain: "Undo is LIFO (stack), BFS is FIFO (queue), priority scheduling needs a heap." },
  { match: "html/css/js roles", stem: "HTML, CSS and JavaScript respectively control…", options: ["Style, structure, behaviour", "Structure, style, behaviour", "Behaviour, style, structure", "Structure, behaviour, style"], answer: 1, explain: "HTML = structure/content, CSS = presentation, JS = behaviour/interactivity." },
  { match: "cloud service models", stem: "In IaaS, who patches the guest operating system?", options: ["The cloud provider", "The customer", "Nobody", "The hardware vendor"], answer: 1, explain: "Shared responsibility: provider secures the infrastructure; in IaaS the customer manages OS and above." },
  { match: "phishing, mfa", stem: "Which practice best protects an account even if the password leaks?", options: ["Longer password only", "Multi-factor authentication (MFA)", "Changing password yearly", "Using the same strong password everywhere"], answer: 1, explain: "MFA adds a second factor, so a leaked password alone is not enough to sign in." },
  { match: "networking basics — dns", stem: "DNS does what, and HTTP 404 means…", options: ["Encrypts traffic; server error", "Maps names to IP addresses; resource not found", "Assigns IP addresses; success", "Routes packets; redirect"], answer: 1, explain: "DNS resolves domain names to IPs; 404 = the requested resource was not found." },
  { match: "oop concepts — encapsulation", stem: "Hiding internal state behind methods is called…", options: ["Inheritance", "Encapsulation", "Polymorphism", "Abstraction of hardware"], answer: 1, explain: "Encapsulation bundles data with the methods that guard access to it." },
  { match: "dbms keys and normal forms", stem: "A table where every non-key attribute depends on the whole primary key is at least in…", options: ["1NF only", "2NF", "BCNF always", "No normal form"], answer: 1, explain: "Removing partial dependencies on part of a composite key is exactly 2NF." },
  { match: "os process states", stem: "A process waiting for disk I/O is in which state?", options: ["Running", "Ready", "Blocked / waiting", "Terminated"], answer: 2, explain: "Waiting on I/O = blocked; it moves to ready when the I/O completes." },
  { match: "stack/queue/tree traversal outputs", stem: "Push 1, 2, 3 on a stack, then pop twice. What comes out, in order?", options: ["1, 2", "3, 2", "2, 3", "3, 1"], answer: 1, explain: "Stack is LIFO: last pushed (3) pops first, then 2." },
  { match: "output of pointer arithmetic on int array", stem: "int a[] = {5, 10, 15}; int *p = &a[2]; What is *(p - 1)?", options: ["5", "10", "15", "Undefined"], answer: 1, explain: "p points to a[2]=15; p-1 points to a[1]=10." },
];

export function findMcq(question: string): McqItem | null {
  const q = question.toLowerCase();
  return MCQ_BANK.find((item) => q.includes(item.match)) ?? null;
}

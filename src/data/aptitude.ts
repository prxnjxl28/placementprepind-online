/**
 * Aptitude module bank — original Quant / Logical / Verbal questions written
 * for PlacementPrep India, modelled on the topic patterns campus OAs test
 * (TCS NQT Foundation, Infosys, Wipro, Accenture, HCLTech, Deloitte).
 * No copied exam questions; every item has one verified key + explanation.
 */

export type AptitudeSection = "quant" | "logical" | "verbal";
export type AptitudeLevel = "Easy" | "Medium" | "Hard";

export interface AptitudeItem {
  section: AptitudeSection;
  topic: string;
  level: AptitudeLevel;
  stem: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  explain: string;
}

export const APTITUDE_SECTIONS: {
  key: AptitudeSection;
  label: string;
  blurb: string;
  topics: string[];
}[] = [
  {
    key: "quant",
    label: "Quantitative Aptitude",
    blurb: "Percentages, time & work, trains, mixtures, probability — the numerical core of every service-company OA.",
    topics: ["Percentages", "Profit & loss", "Interest", "Ratio", "Averages", "Ages", "Time & work", "Pipes & cisterns", "Time, speed & distance", "Trains", "Boats & streams", "Mixtures", "Probability", "Permutations & combinations", "HCF & LCM", "Number system", "Algebra", "Geometry", "Data interpretation", "Mensuration"],
  },
  {
    key: "logical",
    label: "Logical Reasoning",
    blurb: "Series, coding-decoding, blood relations, directions, syllogisms and seating — pattern speed under a sectional timer.",
    topics: ["Number series", "Letter series", "Odd one out", "Coding-decoding", "Blood relations", "Directions", "Syllogisms", "Seating", "Ranking", "Calendar", "Clocks", "Analogies", "Venn diagrams", "Puzzles"],
  },
  {
    key: "verbal",
    label: "Verbal Ability",
    blurb: "Synonyms, grammar, prepositions, idioms and sentence correction — the English section Wipro, Tech Mahindra and Accenture weight heavily.",
    topics: ["Synonyms", "Antonyms", "Grammar", "Prepositions", "Fill in the blank", "Idioms", "One-word substitution", "Spelling", "Sentence correction", "Inference", "Word usage", "Active & passive voice"],
  },
];

const Q = (
  section: AptitudeSection,
  topic: string,
  level: AptitudeLevel,
  stem: string,
  options: [string, string, string, string],
  answer: 0 | 1 | 2 | 3,
  explain: string,
): AptitudeItem => ({ section, topic, level, stem, options, answer, explain });

export const APTITUDE_BANK: AptitudeItem[] = [
  /* ---------------- Quantitative ---------------- */
  Q("quant", "Percentages", "Easy", "A price rises by 20% and then falls by 20%. What is the net change?", ["No change", "4% decrease", "4% increase", "2% decrease"], 1, "100 → 120 after the rise, then 120 × 0.8 = 96. Net effect is a 4% decrease — successive percentages multiply, they don't cancel."),
  Q("quant", "Profit & loss", "Easy", "An item bought for ₹1,200 is sold for ₹1,020. What is the loss percentage?", ["12%", "18%", "15%", "20%"], 2, "Loss is ₹180 on a cost of ₹1,200, and 180/1200 = 15%."),
  Q("quant", "Interest", "Medium", "For ₹10,000 at 10% per year over 2 years, how much more is compound interest than simple interest?", ["₹200", "₹50", "₹110", "₹100"], 3, "For 2 years the difference is P(r/100)² = 10000 × 0.01 = ₹100."),
  Q("quant", "Ratio", "Easy", "Two numbers are in the ratio 4 : 7 and their sum is 132. What is the larger number?", ["48", "72", "84", "96"], 2, "11 parts total 132, so each part is 12 and the larger number is 7 × 12 = 84."),
  Q("quant", "Averages", "Medium", "The average of 6 numbers is 14. Adding a seventh number raises the average to 15. What is the seventh number?", ["15", "18", "21", "24"], 2, "Total goes from 6 × 14 = 84 to 7 × 15 = 105, so the new number is 105 − 84 = 21."),
  Q("quant", "Ages", "Medium", "A father is 3 times as old as his son. After 12 years he will be twice as old. How old is the father now?", ["42 years", "30 years", "48 years", "36 years"], 3, "If the son is s, 3s + 12 = 2(s + 12) gives s = 12, so the father is 36."),
  Q("quant", "Time & work", "Medium", "A finishes a job in 15 days and B in 10 days. Working together, how long do they take?", ["7.5 days", "5 days", "12.5 days", "6 days"], 3, "Combined rate is 1/15 + 1/10 = 1/6 of the job per day, so 6 days."),
  Q("quant", "Pipes & cisterns", "Hard", "Pipe A fills a tank in 6 hours, pipe B in 8 hours, and pipe C empties it in 12 hours. With all three open, how long to fill the tank?", ["5 h 30 min", "4 h 48 min", "6 hours", "4 hours"], 1, "Net rate = 1/6 + 1/8 − 1/12 = 5/24 per hour, so time = 24/5 = 4.8 hours = 4 h 48 min."),
  Q("quant", "Time, speed & distance", "Easy", "A car travels at 60 km/h. How far does it go in 2.5 hours?", ["120 km", "140 km", "150 km", "180 km"], 2, "Distance = speed × time = 60 × 2.5 = 150 km."),
  Q("quant", "Trains", "Medium", "A 180 m train runs at 54 km/h. How long does it take to cross a pole?", ["15 s", "18 s", "10 s", "12 s"], 3, "54 km/h = 15 m/s. Crossing a pole means covering its own length: 180/15 = 12 s."),
  Q("quant", "Boats & streams", "Medium", "A boat goes 14 km/h downstream and 8 km/h upstream. What is the speed of the stream?", ["4 km/h", "2 km/h", "6 km/h", "3 km/h"], 3, "Stream speed = (downstream − upstream)/2 = (14 − 8)/2 = 3 km/h."),
  Q("quant", "Mixtures", "Hard", "40 litres of a milk–water mixture has milk and water in the ratio 3 : 1. How much water must be added to make the ratio 3 : 2?", ["15 L", "5 L", "10 L", "20 L"], 2, "Milk is 30 L and stays fixed. For 3 : 2 the water must be 20 L; it is currently 10 L, so add 10 L."),
  Q("quant", "Probability", "Hard", "A bag has 4 red and 6 blue balls. Two balls are drawn without replacement. What is the probability both are red?", ["4/25", "1/5", "2/15", "1/15"], 2, "P = (4/10) × (3/9) = 12/90 = 2/15. The second draw has one fewer red and one fewer ball overall."),
  Q("quant", "Permutations & combinations", "Medium", "In how many ways can a committee of 2 be chosen from 6 people?", ["12", "15", "30", "36"], 1, "Order doesn't matter: C(6,2) = 6×5/2 = 15."),
  Q("quant", "HCF & LCM", "Easy", "What is the LCM of 12 and 18?", ["54", "24", "72", "36"], 3, "12 = 2²×3 and 18 = 2×3², so LCM = 2²×3² = 36."),
  Q("quant", "Number system", "Medium", "What is the remainder when 2^10 is divided by 7?", ["4", "1", "6", "2"], 3, "2³ = 8 ≡ 1 (mod 7), so 2^9 ≡ 1 and 2^10 ≡ 2."),
  Q("quant", "Algebra", "Easy", "If x + y = 25 and x − y = 5, what is x?", ["10", "12", "15", "20"], 2, "Adding the equations: 2x = 30, so x = 15 (and y = 10)."),
  Q("quant", "Geometry", "Medium", "The angles of a triangle are in the ratio 2 : 3 : 4. What is the largest angle?", ["60°", "70°", "80°", "90°"], 2, "9 parts total 180°, so each part is 20° and the largest angle is 4 × 20° = 80°."),
  Q("quant", "Data interpretation", "Medium", "Daily sales are Mon 40, Tue 55, Wed 50, Thu 65 units. What is the average daily sale?", ["55", "50", "57.5", "52.5"], 3, "Total is 210 over 4 days, and 210/4 = 52.5."),
  Q("quant", "Mensuration", "Hard", "A square has area 144 cm². What is the length of its diagonal?", ["12 cm", "16.97 cm", "18 cm", "24 cm"], 1, "Side is 12 cm, so the diagonal is 12√2 ≈ 16.97 cm."),

  /* ---------------- Logical reasoning ---------------- */
  Q("logical", "Number series", "Easy", "What is the next term: 3, 7, 13, 21, 31, ?", ["45", "41", "47", "43"], 3, "Differences grow by 2: +4, +6, +8, +10, so next is +12, giving 43."),
  Q("logical", "Number series", "Medium", "What is the next term: 2, 3, 5, 9, 17, ?", ["25", "29", "33", "35"], 2, "Each term is double the previous minus 1: 17 × 2 − 1 = 33."),
  Q("logical", "Odd one out", "Easy", "Which number does not belong: 2, 3, 5, 7, 9?", ["2", "5", "7", "9"], 3, "2, 3, 5 and 7 are prime; 9 = 3 × 3 is not."),
  Q("logical", "Coding-decoding", "Medium", "If MANGO is coded as NBOHP, how is APPLE coded?", ["BQQMF", "BQQNF", "APQMF", "BPPMF"], 0, "Each letter shifts forward by one: A→B, P→Q, P→Q, L→M, E→F, giving BQQMF."),
  Q("logical", "Blood relations", "Medium", "A is B's mother. C is A's father. How is C related to B?", ["Uncle", "Father", "Maternal grandfather", "Paternal grandfather"], 2, "C is the father of B's mother, so he is B's maternal grandfather."),
  Q("logical", "Directions", "Easy", "You walk 5 km north, turn right and walk 3 km, then turn right again and walk 5 km. Where are you relative to the start?", ["3 km east", "3 km west", "5 km north", "13 km east"], 0, "The north and south legs cancel; only the 3 km eastward leg remains."),
  Q("logical", "Directions", "Medium", "Facing west, you turn 90° clockwise. Which direction do you face now?", ["South", "East", "North", "West"], 2, "Clockwise from west points north (west → north → east → south)."),
  Q("logical", "Syllogisms", "Hard", "All pens are books. All books are chairs. Which conclusion must be true?", ["All pens are chairs", "All chairs are pens", "Some pens are not chairs", "No conclusion can be drawn"], 0, "Pens sit inside books, which sit inside chairs, so every pen is a chair. The reverse need not hold."),
  Q("logical", "Syllogisms", "Medium", "Some cats are dogs. All dogs are animals. Which conclusion must be true?", ["No cat is an animal", "All animals are cats", "Some cats are animals", "All cats are animals"], 2, "The cats that are dogs are certainly animals, so some cats are animals — but not necessarily all."),
  Q("logical", "Seating", "Medium", "Five people sit in a row. C is in the centre, A is at the left end, and B sits between A and C. Who is second from the left?", ["A", "B", "C", "Cannot be determined"], 1, "The order starts A, B, C, so B is second from the left."),
  Q("logical", "Ranking", "Medium", "Ravi is 7th from the top and 12th from the bottom of a class ranking. How many students are there?", ["19", "17", "20", "18"], 3, "Total = 7 + 12 − 1 = 18; Ravi is counted in both positions."),
  Q("logical", "Calendar", "Easy", "If 1 January is a Thursday, what day is 29 January?", ["Wednesday", "Thursday", "Friday", "Saturday"], 1, "29 January is exactly 28 days (4 weeks) later, so it is also a Thursday."),
  Q("logical", "Clocks", "Hard", "What is the angle between the hands of a clock at 3:30?", ["90°", "60°", "105°", "75°"], 3, "Minute hand is at 180°; hour hand is halfway between 3 and 4, at 105°. The difference is 75°."),
  Q("logical", "Analogies", "Easy", "Book is to pages as wall is to…", ["Cement", "Bricks", "Paint", "House"], 1, "A book is made of pages; a wall is made of bricks — part to whole."),
  Q("logical", "Analogies", "Medium", "Petal is to flower as page is to…", ["Cover", "Book", "Library", "Ink"], 1, "A petal is one part of a flower, just as a page is one part of a book."),
  Q("logical", "Coding-decoding", "Medium", "If A = 1, B = 2, …, Z = 26, what is the sum of the letters in CAT?", ["27", "30", "21", "24"], 3, "C = 3, A = 1, T = 20, and 3 + 1 + 20 = 24."),
  Q("logical", "Number series", "Medium", "What is the next term: 1, 8, 27, 64, ?", ["81", "100", "125", "144"], 2, "These are cubes: 1³, 2³, 3³, 4³, so next is 5³ = 125."),
  Q("logical", "Venn diagrams", "Medium", "In a class of 30, 18 play cricket, 12 play football and 5 play both. How many play neither?", ["10", "15", "0", "5"], 3, "Playing at least one = 18 + 12 − 5 = 25, so neither = 30 − 25 = 5."),
  Q("logical", "Puzzles", "Medium", "A is taller than B, C is shorter than B, and D is taller than A. Who is the tallest?", ["A", "B", "C", "D"], 3, "The order is D > A > B > C, so D is tallest."),
  Q("logical", "Letter series", "Hard", "What comes next: A, C, F, J, O, ?", ["S", "T", "U", "V"], 2, "Gaps grow by one each time: +2, +3, +4, +5, so next is +6 from O, giving U."),

  /* ---------------- Verbal ability ---------------- */
  Q("verbal", "Synonyms", "Easy", "Choose the word closest in meaning to RAPID.", ["Slow", "Fast", "Weak", "Late"], 1, "Rapid means happening quickly — fast."),
  Q("verbal", "Antonyms", "Easy", "Choose the opposite of EXPAND.", ["Enlarge", "Extend", "Spread", "Contract"], 3, "Expand means grow larger; its opposite is contract."),
  Q("verbal", "Synonyms", "Medium", "Choose the word closest in meaning to CANDID.", ["Shy", "Clever", "Rude", "Frank"], 3, "Candid means honest and direct — frank, without being rude."),
  Q("verbal", "Antonyms", "Medium", "Choose the opposite of SCARCE.", ["Costly", "Rare", "Empty", "Abundant"], 3, "Scarce means in short supply; abundant means plentiful."),
  Q("verbal", "Grammar", "Easy", "She ___ to school every day.", ["go", "goes", "going", "gone"], 1, "With a singular subject (she) in the simple present, the verb takes -s: goes."),
  Q("verbal", "Grammar", "Medium", "Neither of the boys ___ present yesterday.", ["are", "have", "were", "was"], 3, "\"Neither\" is singular, so it takes the singular past verb was."),
  Q("verbal", "Grammar", "Medium", "Each of the students ___ a laptop.", ["have", "has", "are having", "were"], 1, "\"Each\" is singular even though \"students\" follows, so the verb is has."),
  Q("verbal", "Prepositions", "Easy", "He is good ___ mathematics.", ["on", "for", "in", "at"], 3, "The fixed phrase is \"good at\" a subject or skill."),
  Q("verbal", "Prepositions", "Medium", "She is senior ___ me in the company.", ["than", "to", "from", "over"], 1, "Senior, junior, superior and inferior take \"to\", not \"than\"."),
  Q("verbal", "Fill in the blank", "Medium", "Despite ___ hard, he could not clear the exam.", ["worked", "works", "work", "working"], 3, "After \"despite\" use the -ing form: despite working hard."),
  Q("verbal", "Idioms", "Medium", "What does \"break the ice\" mean?", ["Stop talking", "End a fight", "Break something cold", "Start a conversation"], 3, "It means easing initial awkwardness and getting people talking."),
  Q("verbal", "Idioms", "Hard", "What does \"bite the bullet\" mean?", ["Eat quickly", "Face a difficulty bravely", "Avoid pain", "Speak harshly"], 1, "It means accepting something unpleasant and dealing with it courageously."),
  Q("verbal", "One-word substitution", "Easy", "A person who writes poems is called a…", ["Author", "Poet", "Editor", "Novelist"], 1, "A poet writes poetry; a novelist writes novels."),
  Q("verbal", "One-word substitution", "Medium", "An extreme fear of heights is called…", ["Hydrophobia", "Claustrophobia", "Arachnophobia", "Acrophobia"], 3, "Acrophobia is fear of heights; claustrophobia is enclosed spaces, arachnophobia is spiders."),
  Q("verbal", "Spelling", "Medium", "Choose the correctly spelled word.", ["Ocurrence", "Occurrance", "Occurence", "Occurrence"], 3, "Occurrence doubles the c and the r: o-c-c-u-r-r-e-n-c-e."),
  Q("verbal", "Spelling", "Hard", "Which spelling is correct?", ["Entreprenuer", "Enterpreneur", "Entreprenur", "Entrepreneur"], 3, "Entrepreneur: e-n-t-r-e-p-r-e-n-e-u-r, from the French entreprendre."),
  Q("verbal", "Sentence correction", "Medium", "Choose the correct sentence.", ["He don't likes coffee.", "He doesn't like coffee.", "He doesn't likes coffee.", "He not like coffee."], 1, "With he/she/it use doesn't + base verb: doesn't like."),
  Q("verbal", "Inference", "Medium", "All engineers in the team know Python. Meera is an engineer in the team. What must be true?", ["Meera teaches Python.", "Meera may know Python.", "Meera dislikes Python.", "Meera knows Python."], 3, "Meera belongs to the group that all know Python, so she certainly knows it."),
  Q("verbal", "Word usage", "Hard", "The scarf really ___ her dress.", ["compliments", "complements", "compliment", "complementing"], 1, "Complement means completes or goes well with; compliment means praise."),
  Q("verbal", "Active & passive voice", "Medium", "Choose the passive form of: \"She wrote the letter.\"", ["The letter written by her.", "The letter is written by her.", "The letter has wrote by her.", "The letter was written by her."], 3, "Past simple active (wrote) becomes was + past participle (was written)."),

  /* ---------------- Quantitative (additional) ---------------- */
  Q("quant", "Percentages", "Easy", "In a class of 240 students, 45% are girls. How many boys are there?", ["108", "132", "120", "144"], 1, "Girls = 45% of 240 = 108, so boys = 240 − 108 = 132."),
  Q("quant", "Ratio", "Easy", "₹4,500 is divided in the ratio 2 : 3 : 4. What is the largest share?", ["₹2,000", "₹1,000", "₹1,500", "₹2,250"], 0, "There are 9 parts, so each part is 4500/9 = ₹500 and the largest share is 4 × 500 = ₹2,000."),
  Q("quant", "Averages", "Easy", "What is the average of 12, 18, 24 and 30?", ["20", "21", "22", "24"], 1, "The sum is 12 + 18 + 24 + 30 = 84, and 84/4 = 21."),
  Q("quant", "HCF & LCM", "Easy", "What is the HCF of 24 and 36?", ["6", "18", "8", "12"], 3, "24 = 2³ × 3 and 36 = 2² × 3², so the HCF takes the lower powers: 2² × 3 = 12."),
  Q("quant", "Algebra", "Easy", "If 3x − 7 = 20, what is x?", ["7", "8", "9", "11"], 2, "3x = 20 + 7 = 27, so x = 27/3 = 9."),
  Q("quant", "Geometry", "Easy", "What is the supplement of a 65° angle?", ["115°", "25°", "105°", "125°"], 0, "Supplementary angles add to 180°, so the supplement is 180° − 65° = 115°."),
  Q("quant", "Time, speed & distance", "Easy", "A speed of 72 km/h equals how many metres per second?", ["18 m/s", "20 m/s", "24 m/s", "25 m/s"], 1, "Multiply by 5/18 to convert km/h to m/s: 72 × 5/18 = 20 m/s."),
  Q("quant", "Profit & loss", "Medium", "An article marked at ₹2,000 is sold at a 15% discount. If its cost price is ₹1,360, what is the profit percentage?", ["20%", "25%", "30%", "15%"], 1, "Selling price = 2000 × 0.85 = ₹1,700. Profit = 1700 − 1360 = ₹340, and 340/1360 × 100 = 25%."),
  Q("quant", "Interest", "Medium", "Simple interest of ₹2,880 is earned in 3 years at 8% per year. What is the principal?", ["₹10,000", "₹14,400", "₹9,600", "₹12,000"], 3, "SI = P × 8 × 3/100 = 0.24P, so P = 2880/0.24 = ₹12,000."),
  Q("quant", "Ages", "Medium", "Two siblings' ages are in the ratio 7 : 5. After 6 years the ratio will be 4 : 3. How old is the older sibling now?", ["35 years", "42 years", "30 years", "48 years"], 1, "Let the ages be 7x and 5x. Then (7x + 6)/(5x + 6) = 4/3 gives 21x + 18 = 20x + 24, so x = 6 and the older age is 7 × 6 = 42."),
  Q("quant", "Time & work", "Medium", "A is twice as efficient as B. Together they finish a job in 12 days. How long would B take alone?", ["18 days", "24 days", "30 days", "36 days"], 3, "Take B's rate as 1 unit/day and A's as 2, so together they do 3 units/day and the job is 36 units. B alone needs 36/1 = 36 days."),
  Q("quant", "Trains", "Medium", "A 240 m train crosses a 360 m platform in 30 seconds. What is its speed?", ["60 km/h", "72 km/h", "80 km/h", "90 km/h"], 1, "It covers 240 + 360 = 600 m in 30 s, i.e. 20 m/s. Converting, 20 × 18/5 = 72 km/h."),
  Q("quant", "Boats & streams", "Medium", "A boat's speed in still water is 12 km/h and the stream flows at 3 km/h. How long does it take to travel 45 km downstream?", ["2.5 hours", "4 hours", "5 hours", "3 hours"], 3, "Downstream speed = 12 + 3 = 15 km/h, so the time is 45/15 = 3 hours."),
  Q("quant", "Permutations & combinations", "Medium", "In how many ways can 5 distinct books be arranged in a row on a shelf?", ["60", "100", "120", "25"], 2, "Order matters, so the count is 5! = 5 × 4 × 3 × 2 × 1 = 120."),
  Q("quant", "Number system", "Medium", "What is the smallest four-digit number divisible by 12, 18 and 24?", ["1008", "1024", "1080", "1152"], 0, "The LCM of 12, 18 and 24 is 72. Since 72 × 13 = 936 (three digits), the next multiple, 72 × 14 = 1008, is the smallest four-digit one."),
  Q("quant", "Pipes & cisterns", "Hard", "Pipe A fills a tank in 12 hours and pipe B in 18 hours. Both run together for 4 hours, then B is closed. How much longer does A alone take to fill the tank?", ["4 hours", "5 hours", "5 hours 20 minutes", "6 hours 40 minutes"], 2, "Together they fill 1/12 + 1/18 = 5/36 per hour, so in 4 hours they fill 20/36 = 5/9. The remaining 4/9 at A's rate of 1/12 per hour takes (4/9) × 12 = 16/3 hours = 5 hours 20 minutes."),
  Q("quant", "Mixtures", "Hard", "How many litres of a 30% acid solution must be mixed with a 50% acid solution to make 40 litres of a 42% acid solution?", ["12 L", "20 L", "24 L", "16 L"], 3, "Let x be the litres of 30% solution. Then 0.30x + 0.50(40 − x) = 0.42 × 40 = 16.8, so 20 − 0.20x = 16.8 and x = 16."),
  Q("quant", "Probability", "Hard", "A fair coin is tossed 4 times. What is the probability of getting exactly 2 heads?", ["1/4", "3/8", "1/2", "5/16"], 1, "There are 2⁴ = 16 equally likely outcomes and C(4,2) = 6 of them have exactly 2 heads, so the probability is 6/16 = 3/8."),
  Q("quant", "Data interpretation", "Hard", "A company's revenue and costs (₹ lakh) were: 2023 — revenue 120, costs 90; 2024 — revenue 150, costs 105. By what percentage did its profit increase?", ["50%", "25%", "40%", "60%"], 0, "Profit rose from 120 − 90 = 30 to 150 − 105 = 45 lakh, an increase of 15 on a base of 30, i.e. 50%."),
  Q("quant", "Mensuration", "Hard", "A right circular cone has base radius 6 cm and height 8 cm. Taking π = 3.14, what is its curved surface area?", ["150.72 cm²", "226.08 cm²", "301.44 cm²", "188.4 cm²"], 3, "Slant height = √(6² + 8²) = 10 cm. Curved surface area = πrl = 3.14 × 6 × 10 = 188.4 cm²."),

  /* ---------------- Logical reasoning (additional) ---------------- */
  Q("logical", "Odd one out", "Easy", "Which number does not belong: 11, 13, 17, 21?", ["13", "21", "11", "17"], 1, "11, 13 and 17 are prime; 21 = 3 × 7 is not."),
  Q("logical", "Directions", "Easy", "You are facing east and turn left. Which direction do you face now?", ["North", "South", "West", "East"], 0, "Turning left from east points you north (east → north → west → south for left turns)."),
  Q("logical", "Calendar", "Easy", "If today is Friday, what day will it be 10 days from today?", ["Sunday", "Monday", "Tuesday", "Thursday"], 1, "7 days later is Friday again; 3 more days takes Friday → Saturday → Sunday → Monday."),
  Q("logical", "Analogies", "Easy", "Doctor is to hospital as teacher is to…", ["Student", "Book", "School", "Classroom"], 2, "A doctor works in a hospital; a teacher works in a school — person to workplace."),
  Q("logical", "Blood relations", "Easy", "Your father's sister is your…", ["Maternal aunt", "Paternal aunt", "Cousin", "Grandmother"], 1, "A father's sister is an aunt on the father's side — a paternal aunt."),
  Q("logical", "Ranking", "Easy", "In a class of 20, Meena ranks 5th from the top. What is her rank from the bottom?", ["15th", "16th", "17th", "20th"], 1, "Rank from the bottom = total − rank from top + 1 = 20 − 5 + 1 = 16th."),
  Q("logical", "Letter series", "Easy", "What comes next: B, E, H, K, N, ?", ["P", "Q", "R", "S"], 1, "Each letter advances by 3 positions, so after N comes Q."),
  Q("logical", "Coding-decoding", "Medium", "In a code where each letter is replaced by its reverse-alphabet partner (A↔Z, B↔Y, …), CAT becomes XZG. How is DOG coded?", ["WLT", "WLG", "TLW", "WMT"], 0, "D↔W, O↔L and G↔T, so DOG becomes WLT."),
  Q("logical", "Seating", "Medium", "Five people A, B, C, D and E sit in a row. B sits immediately to the right of A, D is at the right end, and C sits between B and E. Who sits in the middle?", ["A", "B", "C", "E"], 2, "A and B occupy the first two seats and D the last, leaving C and E in between with C next to B: the order is A, B, C, E, D, so C is in the middle."),
  Q("logical", "Syllogisms", "Medium", "No doctors are teachers. Some teachers are writers. Which conclusion must be true?", ["Some writers are doctors", "Some writers are not doctors", "All writers are teachers", "No writer is a doctor"], 1, "The writers who are teachers cannot be doctors, so some writers are not doctors. Other writers might still be doctors."),
  Q("logical", "Venn diagrams", "Medium", "In a group of 50 students, 28 speak Hindi, 22 speak English and 8 speak neither. How many speak both?", ["6", "8", "10", "12"], 1, "Speaking at least one language = 50 − 8 = 42. Both = 28 + 22 − 42 = 8."),
  Q("logical", "Puzzles", "Medium", "Box W is heavier than box X, box X is heavier than box Y, and box Y is heavier than box Z. Which box is the lightest?", ["W", "X", "Y", "Z"], 3, "The order is W > X > Y > Z, so Z is the lightest."),
  Q("logical", "Clocks", "Medium", "At 2:20, how many degrees apart are a clock's hour and minute hands?", ["40°", "50°", "60°", "70°"], 1, "The minute hand is at 20 × 6° = 120°; the hour hand is at 2 × 30° + 20 × 0.5° = 70°. The difference is 50°."),
  Q("logical", "Number series", "Medium", "What is the next term: 4, 9, 19, 39, 79, ?", ["119", "139", "159", "169"], 2, "Each term is double the previous plus 1: 79 × 2 + 1 = 159."),
  Q("logical", "Blood relations", "Medium", "A and B are siblings, and B is the brother. Their mother C is married to D. What is D to A?", ["Uncle", "Father", "Grandfather", "Brother"], 1, "C is the mother of A's brother, so C is A's mother too, and her husband D is A's father."),
  Q("logical", "Letter series", "Hard", "What comes next: AZ, BY, CX, DW, ?", ["FU", "EV", "EU", "FV"], 1, "The first letter moves forward (A, B, C, D, E) while the second moves backward (Z, Y, X, W, V), giving EV."),
  Q("logical", "Coding-decoding", "Hard", "In a code, CAT is written as DCW, where the letters shift forward by 1, 2 and 3 places respectively. How is DOG written?", ["EQJ", "EPJ", "FQJ", "EQK"], 0, "D + 1 = E, O + 2 = Q and G + 3 = J, so DOG becomes EQJ."),
  Q("logical", "Puzzles", "Hard", "Three boxes are labelled Apples, Oranges and Mixed, but every label is wrong. You draw one fruit from the box labelled Mixed and it is an apple. Which box contains only oranges?", ["The box labelled Oranges", "The box labelled Apples", "The box labelled Mixed", "It cannot be determined"], 1, "The Mixed label is wrong, so that box is pure — and the apple shows it holds only apples. The Oranges label is also wrong and cannot be the pure oranges, so it must be the mixed box, leaving only oranges in the box labelled Apples."),
  Q("logical", "Syllogisms", "Hard", "All A are B. Some B are C. No C are D. Which conclusion must be true?", ["Some A are C", "Some B are not D", "All B are not D", "No A are D"], 1, "The B that are also C cannot be D, since no C are D — so some B are not D. Nothing forces any A to be C or keeps A away from D."),
  Q("logical", "Calendar", "Hard", "A leap year begins on a Monday. On what day does the following year begin?", ["Tuesday", "Wednesday", "Thursday", "Monday"], 1, "A leap year has 366 days = 52 weeks + 2 days, so the next year starts 2 weekdays later: Monday → Wednesday."),

  /* ---------------- Verbal ability (additional) ---------------- */
  Q("verbal", "Synonyms", "Easy", "Choose the word closest in meaning to BEGIN.", ["End", "Start", "Delay", "Finish"], 1, "To begin is to start something."),
  Q("verbal", "Antonyms", "Easy", "Choose the opposite of ANCIENT.", ["Old", "Modern", "Antique", "Historic"], 1, "Ancient means very old; its opposite is modern."),
  Q("verbal", "Grammar", "Easy", "They ___ playing in the park now.", ["is", "are", "am", "be"], 1, "With the plural subject \"they\" in the present continuous, the auxiliary is are."),
  Q("verbal", "Prepositions", "Easy", "The train arrived ___ the station on time.", ["on", "at", "for", "by"], 1, "We use \"arrive at\" for a specific place such as a station (\"arrive in\" suits a city or country)."),
  Q("verbal", "Fill in the blank", "Easy", "He is ___ honest man.", ["a", "an", "many", "much"], 1, "The h in honest is silent, so the word begins with a vowel sound and takes an."),
  Q("verbal", "One-word substitution", "Easy", "A person who cannot read or write is called…", ["Illiterate", "Ignorant", "Blind", "Deaf"], 0, "Illiterate specifically means unable to read or write; ignorant means lacking knowledge in general."),
  Q("verbal", "Spelling", "Easy", "Pick the word that is spelled correctly.", ["Neccessary", "Necesary", "Necessary", "Necessery"], 2, "Necessary has one c and double s: n-e-c-e-s-s-a-r-y."),
  Q("verbal", "Fill in the blank", "Medium", "Hardly had she entered the room ___ the phone rang.", ["than", "when", "then", "that"], 1, "The correlative pair is \"hardly … when\" (\"no sooner … than\" is the matching pair for no sooner)."),
  Q("verbal", "Sentence correction", "Medium", "Which of these sentences is grammatically correct?", ["One of my friends live nearby.", "One of my friends are living nearby.", "One of my friends lives nearby.", "One of my friends have lived nearby."], 2, "The subject is \"one\" (singular), not \"friends\", so the verb is lives."),
  Q("verbal", "Inference", "Medium", "After a student survey, the library extended its opening hours. What must be true?", ["Students demanded longer hours.", "The extension happened after the survey.", "The old hours were too short.", "All students use the library."], 1, "Only the sequence is guaranteed: the survey came first, then the extension. The passage does not say what students asked for."),
  Q("verbal", "Word usage", "Medium", "Yesterday's weather ___ our travel plans.", ["effect", "effected", "affected", "affecting"], 2, "Affect is the verb meaning to influence; effect is usually the noun meaning a result."),
  Q("verbal", "Active & passive voice", "Medium", "Choose the passive form of: \"They are building a bridge.\"", ["A bridge was being built by them.", "A bridge is built by them.", "A bridge has been building by them.", "A bridge is being built by them."], 3, "Present continuous active (are building) becomes is being + past participle (is being built)."),
  Q("verbal", "Idioms", "Medium", "What does \"once in a blue moon\" mean?", ["Every night", "Very rarely", "Suddenly", "In secret"], 1, "It describes something that happens very rarely."),
  Q("verbal", "Grammar", "Medium", "If I ___ rich, I would travel the world.", ["were", "am", "will be", "had been"], 0, "In a hypothetical (second) conditional, use were for all subjects: If I were rich, I would…"),
  Q("verbal", "Prepositions", "Medium", "He was accused ___ theft.", ["for", "of", "with", "about"], 1, "The fixed phrase is \"accused of\" a crime."),
  Q("verbal", "Sentence correction", "Hard", "Which sentence is free of grammatical error?", ["Walking to the office, the rain soaked my shirt.", "Walking to the office, my shirt was soaked by the rain.", "While I was walking to the office, the rain soaked my shirt.", "Walking to the office, the rain was soaking my shirt."], 2, "\"Walking to the office\" must describe the subject of the sentence; only the third option gives it a subject (I) who is walking."),
  Q("verbal", "Inference", "Hard", "A shop cut all prices by 20% and the number of units sold rose by 10%, yet total profit fell. What must be true about revenue?", ["Revenue rose.", "Revenue fell.", "Costs rose.", "Fewer customers visited."], 1, "Revenue changes by 0.80 × 1.10 = 0.88, so revenue fell to 88% of its earlier value despite selling more units."),
  Q("verbal", "Word usage", "Hard", "Please buy pens and paper from the ___ shop.", ["stationary", "stationery", "stationairy", "stationarry"], 1, "Stationery means writing materials; stationary means not moving."),
  Q("verbal", "Active & passive voice", "Hard", "Choose the passive form of: \"She will have completed the report by Friday.\"", ["The report will have completed by her by Friday.", "The report will have been completing by her by Friday.", "The report would have been completed by her by Friday.", "The report will have been completed by her by Friday."], 3, "Future perfect active (will have completed) becomes will have been + past participle (will have been completed)."),
  Q("verbal", "Fill in the blank", "Hard", "The new evidence ___ the earlier theory, forcing scientists to revise it.", ["underlined", "undertook", "undermined", "underrated"], 2, "To undermine a theory is to weaken its foundations — which is why it had to be revised."),
  /* ---------------- Daily additions 2026-12-28 ---------------- */
  Q("quant", "Percentages", "Medium", "A salary is cut by 20% and later raised by 25% on the reduced salary. What is the net change from the original?", ["5% increase", "No change", "5% decrease", "1% decrease"], 1, "100 becomes 80 after the cut, then 80 x 1.25 = 100. Successive percentages multiply: 0.80 x 1.25 = 1, so there is no net change."),
  Q("quant", "Time & work", "Hard", "A can do a job in 20 days and B in 30 days. They work together for 5 days, then A leaves. How much longer does B alone take to finish?", ["15 days", "16.5 days", "17.5 days", "20 days"], 2, "Together they do 1/20 + 1/30 = 1/12 per day, so 5 days completes 5/12. The remaining 7/12 at B's rate of 1/30 per day takes (7/12) x 30 = 17.5 days."),
  Q("quant", "Trains", "Medium", "Two trains 200 m and 300 m long run towards each other at 60 km/h and 40 km/h. How long do they take to cross each other completely?", ["15 s", "18 s", "20 s", "25 s"], 1, "Relative speed is 100 km/h = 100 x 5/18 m/s. Total distance is 200 + 300 = 500 m, so time = 500 / (500/18) = 18 seconds."),
  Q("quant", "Probability", "Medium", "Two fair dice are rolled. What is the probability that the sum is at least 11?", ["1/18", "1/12", "1/9", "5/36"], 1, "Sums of 11 or 12 occur for (5,6), (6,5) and (6,6): 3 of 36 outcomes, so the probability is 3/36 = 1/12."),
  Q("quant", "Data interpretation", "Medium", "Monthly units sold: Jan 120, Feb 150, Mar 135, Apr 165. What is the percentage increase from January to April?", ["27.5%", "30%", "37.5%", "45%"], 2, "The increase is 165 - 120 = 45 on a January base of 120, and 45/120 = 37.5%. February and March values are distractors."),
  Q("quant", "Algebra", "Hard", "If x + 1/x = 5 (x is non-zero), what is x^2 + 1/x^2?", ["21", "23", "25", "27"], 1, "Squaring both sides: x^2 + 2 + 1/x^2 = 25, so x^2 + 1/x^2 = 23."),
  Q("logical", "Number series", "Easy", "What is the next term: 3, 5, 9, 15, 23, ?", ["29", "31", "33", "35"], 2, "Differences grow by 2 each time: +2, +4, +6, +8, so the next gap is +10, giving 33."),
  Q("logical", "Coding-decoding", "Medium", "If each letter shifts two places forward (A becomes C), how is DELHI coded?", ["FGNJK", "FGMJK", "EGNJK", "FGNIK"], 0, "D to F, E to G, L to N, H to J and I to K, giving FGNJK."),
  Q("logical", "Directions", "Medium", "You walk 3 km east and then 4 km north. How far are you from your starting point in a straight line?", ["5 km", "6 km", "7 km", "12 km"], 0, "The two legs form a right triangle with sides 3 and 4, so the straight-line distance is the hypotenuse: 5 km."),
  Q("logical", "Syllogisms", "Medium", "All engineers are graduates. Some graduates are managers. Which conclusion must be true?", ["Some engineers are managers", "All managers are engineers", "Some graduates are engineers", "No engineer is a manager"], 2, "Every engineer is a graduate, so at least those graduates are engineers. The managers among graduates need not include any engineer."),
  Q("logical", "Clocks", "Hard", "What is the smaller angle between the hands of a clock at 4:40?", ["80 degrees", "90 degrees", "100 degrees", "110 degrees"], 2, "The minute hand is at 40 x 6 = 240 degrees; the hour hand is at 4 x 30 + 40 x 0.5 = 140 degrees. The difference is 100 degrees."),
  Q("logical", "Ranking", "Medium", "In a queue of 25 people, Asha is 9th from the front and Ben is 9th from the back. How many people stand between them?", ["5", "6", "7", "8"], 2, "Ben is 25 - 9 + 1 = 17th from the front. People between positions 9 and 17 are positions 10 to 16: 7 people."),
  Q("verbal", "Synonyms", "Medium", "Choose the word closest in meaning to METICULOUS.", ["Careless", "Very careful about detail", "Extremely fast", "Quiet and shy"], 1, "Meticulous means showing great attention to detail."),
  Q("verbal", "Antonyms", "Easy", "Choose the opposite of TRANSPARENT.", ["Clear", "Bright", "Opaque", "Fragile"], 2, "Transparent lets light through so you can see clearly; opaque does not."),
  Q("verbal", "Grammar", "Medium", "The list of candidates ___ been finalised.", ["have", "has", "are", "were"], 1, "The subject is 'list' (singular), not 'candidates', so the verb is has."),
  Q("verbal", "Prepositions", "Medium", "She insisted ___ paying for everyone's coffee.", ["to", "for", "on", "in"], 2, "The fixed phrase is 'insist on' followed by the -ing form."),
  Q("verbal", "Idioms", "Easy", "What does 'hit the sack' mean?", ["Start a fight", "Go to bed", "Work harder", "Leave in anger"], 1, "It is an informal way of saying go to bed or go to sleep."),
  Q("verbal", "Sentence correction", "Medium", "Choose the grammatically correct sentence.", ["Each of the answers are correct.", "Each of the answers is correct.", "Each of the answer is correct.", "Each answers is correct."], 1, "'Each' is singular, so it takes 'is', and 'of the answers' keeps the plural noun after 'of'."),
  /* ---------------- Daily additions 2026-12-29 ---------------- */
  Q("quant", "Profit & loss", "Medium", "An article costing 800 rupees is marked 25% above cost and then sold at a 10% discount on the marked price. What is the profit percentage?", ["10%", "12.5%", "15%", "20%"], 1, "Marked price is 800 x 1.25 = 1,000. After a 10% discount the selling price is 900, a profit of 100 on 800, which is 12.5%."),
  Q("quant", "Interest", "Hard", "What is the difference between compound interest and simple interest on 10,000 rupees at 10% per year for 2 years?", ["50 rupees", "100 rupees", "150 rupees", "200 rupees"], 1, "For 2 years, CI - SI = P(r/100)^2 = 10,000 x 0.01 = 100 rupees. Simple interest is 2,000 and compound interest is 2,100."),
  Q("quant", "Averages", "Medium", "A class of 30 students averages 60 marks. Another group of 10 students averages 75 marks. What is the combined average?", ["62.5", "63.75", "65", "67.5"], 1, "Work with totals: 30 x 60 = 1,800 and 10 x 75 = 750. Combined total 2,550 over 40 students gives 63.75."),
  Q("quant", "Time, speed & distance", "Hard", "A car covers the first half of a journey at 40 km/h and the second half at 60 km/h. What is its average speed for the whole journey?", ["48 km/h", "50 km/h", "52 km/h", "45 km/h"], 0, "For equal distances the average is the harmonic mean: 2 x 40 x 60 / (40 + 60) = 48 km/h, not the simple average of 50."),
  Q("quant", "Mixtures", "Medium", "A 40-litre mixture of milk and water is in the ratio 3:1. If 10 litres of water are added, what is the new milk-to-water ratio?", ["3:1", "2:1", "3:2", "5:3"], 2, "Milk is 30 litres and water is 10 litres. Adding 10 litres of water makes it 30:20, which simplifies to 3:2."),
  Q("quant", "Permutations & combinations", "Medium", "In how many ways can a committee of 3 people be chosen from a group of 8?", ["24", "56", "112", "336"], 1, "Order does not matter, so use combinations: 8 choose 3 = (8 x 7 x 6) / (3 x 2 x 1) = 56."),
  Q("logical", "Letter series", "Medium", "What comes next in the series B, D, G, K, P, ?", ["T", "U", "V", "W"], 2, "Positions are 2, 4, 7, 11, 16 with gaps growing by one each time: +2, +3, +4, +5. The next gap is +6, giving position 22, which is V."),
  Q("logical", "Blood relations", "Medium", "P is the mother of Q, and Q is the father of R. How is P related to R?", ["Maternal grandmother", "Paternal grandmother", "Aunt", "Mother"], 1, "P is the mother of Q, who is the father of R, so P is the paternal grandmother of R."),
  Q("logical", "Venn diagrams", "Medium", "In a class of 50 students, 30 play cricket, 20 play football and 10 play both. How many play neither?", ["0", "10", "20", "30"], 1, "Students playing at least one sport: 30 + 20 - 10 = 40. So neither = 50 - 40 = 10."),
  Q("logical", "Calendar", "Hard", "In a non-leap year, 1 January is a Monday. What day of the week is 31 December of the same year?", ["Sunday", "Monday", "Tuesday", "Wednesday"], 1, "31 December is day 365, which is 364 days after 1 January. Since 364 is exactly 52 weeks, it falls on the same weekday: Monday."),
  Q("logical", "Coding-decoding", "Hard", "In a code where A becomes Z, B becomes Y and so on (reverse alphabet), how is CAT coded?", ["XZG", "DBU", "YZA", "XZH"], 0, "Reverse-alphabet pairs: C pairs with X, A with Z and T with G, giving XZG."),
  Q("logical", "Ranking", "Easy", "A is taller than B. C is shorter than B. D is taller than A. Who is the shortest?", ["A", "B", "C", "D"], 2, "The order from tallest is D, then A, then B, then C, so C is the shortest."),
  Q("verbal", "Synonyms", "Medium", "Choose the word closest in meaning to DILIGENT.", ["Lazy", "Hard-working and careful", "Angry", "Careless"], 1, "Diligent describes someone who works hard and carefully."),
  Q("verbal", "Antonyms", "Medium", "Choose the opposite of OBSCURE.", ["Hidden", "Well-known and clear", "Dark", "Difficult"], 1, "Obscure means not well known or hard to understand; its opposite is well-known and clear."),
  Q("verbal", "Grammar", "Hard", "Neither the teacher nor the students ___ present in the hall.", ["was", "were", "is", "has been"], 1, "With neither...nor, the verb agrees with the nearer subject. Students is plural, so the verb is were."),
  Q("verbal", "Prepositions", "Easy", "Our success depends ___ careful planning.", ["in", "at", "on", "for"], 2, "The fixed phrase is depend on."),
  Q("verbal", "Idioms", "Medium", "What does burn the midnight oil mean?", ["Waste resources", "Work or study late into the night", "Start a fire", "Sleep early"], 1, "It means working or studying late at night."),
  Q("verbal", "Reported speech", "Medium", "Choose the correct indirect form: He said, I am busy today.", ["He said that he is busy today.", "He said that he was busy that day.", "He said that I was busy today.", "He said he will be busy that day."], 1, "In reported speech the present tense shifts back (am becomes was) and today becomes that day."),
  /* ---------------- Daily additions 2026-12-30 ---------------- */
  Q("quant", "Percentages", "Medium", "A number increased by 25% becomes 300. What was the original number?", ["225", "240", "250", "275"], 1, "The increased value is 125% of the original, so the original is 300 / 1.25 = 240."),
  Q("quant", "Profit & loss", "Hard", "The cost price of 12 articles equals the selling price of 10 articles. What is the profit percentage?", ["16.67%", "20%", "25%", "10%"], 1, "Let each article cost 10 rupees, so 12 cost 120. Selling 10 for 120 means each sells for 12, a profit of 2 on 10, which is 20%."),
  Q("quant", "Interest", "Medium", "What is the amount after 2 years on 20,000 rupees at 8% compound interest per year?", ["23,200 rupees", "23,328 rupees", "23,400 rupees", "23,600 rupees"], 1, "Amount = 20,000 x 1.08 x 1.08 = 20,000 x 1.1664 = 23,328 rupees."),
  Q("quant", "Time & work", "Hard", "A can do a job in 24 days and B in 36 days. They work together for 8 days, then A leaves. How much longer does B alone take?", ["12 days", "14 days", "16 days", "18 days"], 2, "Together they do 1/24 + 1/36 = 5/72 per day, so 8 days completes 40/72 = 5/9. The remaining 4/9 at B's rate of 1/36 per day takes (4/9) x 36 = 16 days."),
  Q("quant", "Probability", "Medium", "A bag has 3 red and 5 blue balls. Two balls are drawn without replacement. What is the probability both are blue?", ["5/14", "25/64", "3/14", "15/56"], 0, "The probability is (5/8) x (4/7) = 20/56 = 5/14."),
  Q("quant", "Mensuration", "Hard", "A cylinder has radius 7 cm and height 10 cm. Taking pi = 22/7, what is its volume?", ["1,440 cm^3", "1,540 cm^3", "1,640 cm^3", "1,740 cm^3"], 1, "Volume = pi r^2 h = (22/7) x 49 x 10 = 22 x 7 x 10 = 1,540 cm^3."),
  Q("logical", "Number series", "Medium", "What is the next term: 6, 11, 21, 36, 56, ?", ["76", "81", "86", "91"], 1, "Differences grow by 5 each time: +5, +10, +15, +20, so the next gap is +25, giving 81."),
  Q("logical", "Letter series", "Hard", "What comes next: D, G, K, P, V, ?", ["B", "C", "D", "A"], 1, "The gaps grow by one: +3, +4, +5, +6, so the next gap is +7. V is the 22nd letter; 22 + 7 = 29, wrapping past Z to C."),
  Q("logical", "Coding-decoding", "Medium", "In a code each letter shifts one place backward (B becomes A). How is PAPER coded?", ["OZODQ", "QBQFS", "OZPEQ", "PZODQ"], 0, "P to O, A to Z, P to O, E to D and R to Q, giving OZODQ."),
  Q("logical", "Directions", "Medium", "You walk 10 km north, 6 km east, 10 km south and 2 km west. Where are you relative to your starting point?", ["4 km east", "4 km west", "8 km east", "Back at the start"], 0, "North and south legs cancel. East 6 km minus west 2 km leaves you 4 km east of the start."),
  Q("logical", "Syllogisms", "Medium", "All roses are flowers. Some flowers fade quickly. Which conclusion must be true?", ["Some roses fade quickly", "All flowers are roses", "Some flowers are roses", "No rose fades quickly"], 2, "Every rose is a flower, so at least those flowers are roses. The quickly fading flowers need not include any rose."),
  Q("logical", "Calendar", "Medium", "If 1 March is a Wednesday, what day of the week is 31 March in the same year?", ["Thursday", "Friday", "Saturday", "Sunday"], 1, "31 March is 30 days after 1 March. 30 mod 7 = 2, so the weekday advances by two: Wednesday to Friday."),
  Q("verbal", "Synonyms", "Easy", "Choose the word closest in meaning to VIVID.", ["Dull", "Bright and clear", "Silent", "Weak"], 1, "Vivid means producing powerful, clear images or being bright and intense."),
  Q("verbal", "Antonyms", "Medium", "Choose the opposite of RELUCTANT.", ["Unwilling", "Eager", "Careful", "Tired"], 1, "Reluctant means unwilling or hesitant; eager is its opposite."),
  Q("verbal", "Grammar", "Medium", "The committee ___ submitted its report to the board.", ["have", "has", "are", "were"], 1, "Committee is treated as a single unit here (its report), so it takes the singular verb has."),
  Q("verbal", "Prepositions", "Easy", "She is capable ___ handling the whole project alone.", ["to", "for", "of", "in"], 2, "The fixed phrase is capable of, followed by the -ing form."),
  Q("verbal", "Idioms", "Easy", "What does once in a blue moon mean?", ["Every month", "Very rarely", "At night only", "Without warning"], 1, "It describes something that happens very rarely."),
  Q("verbal", "Sentence correction", "Medium", "Choose the grammatically correct sentence.", ["Neither of the answers are correct.", "Neither of the answers is correct.", "Neither of the answer is correct.", "Neither answers is correct."], 1, "Neither is singular, so it takes is, and of the answers keeps the plural noun after of."),
  /* ---------------- Daily additions 2026-12-31 ---------------- */
  Q("quant", "Ratio", "Medium", "If A : B = 3 : 5 and B : C = 10 : 7, what is A : C?", ["3 : 7", "6 : 7", "5 : 7", "6 : 5"], 1, "Scale the first ratio so B is 10: A : B = 6 : 10. With B : C = 10 : 7, A : C = 6 : 7."),
  Q("quant", "Ages", "Hard", "A mother is 4 times as old as her daughter. After 20 years, she will be twice as old as her daughter. How old is the mother now?", ["32 years", "36 years", "40 years", "44 years"], 2, "If the daughter is d, then 4d + 20 = 2(d + 20), so 2d = 20 and d = 10. The mother is 4 x 10 = 40."),
  Q("quant", "Mixtures", "Hard", "A 60 kg salt solution is 10% salt by weight. How much water must evaporate for the solution to become 15% salt?", ["10 kg", "15 kg", "20 kg", "25 kg"], 2, "Salt stays fixed at 6 kg. For 6 kg to be 15% of the solution, the total must be 6 / 0.15 = 40 kg, so 60 - 40 = 20 kg of water evaporates."),
  Q("quant", "Geometry", "Medium", "A rectangle has perimeter 56 cm and length 18 cm. What is its area?", ["144 cm^2", "162 cm^2", "180 cm^2", "198 cm^2"], 2, "Length plus width is half the perimeter, 28 cm, so the width is 28 - 18 = 10 cm. Area is 18 x 10 = 180 cm^2."),
  Q("quant", "Number system", "Hard", "What is the remainder when 3^7 is divided by 5?", ["1", "2", "3", "4"], 1, "Remainders of powers of 3 modulo 5 cycle 3, 4, 2, 1. The 7th power lands on the third value in the cycle, 2."),
  Q("quant", "Data interpretation", "Medium", "A profit of 2,40,000 rupees is shared so A gets 40%, B gets 35% and C gets 25%. How much more does A get than C?", ["24,000 rupees", "30,000 rupees", "36,000 rupees", "48,000 rupees"], 2, "A gets 15 percentage points more than C, and 15% of 2,40,000 is 36,000 rupees."),
  Q("logical", "Number series", "Hard", "What is the next term: 5, 11, 23, 47, 95, ?", ["141", "165", "191", "203"], 2, "Each term is twice the previous term plus 1: 5 x 2 + 1 = 11, 11 x 2 + 1 = 23, and so on. Next is 95 x 2 + 1 = 191."),
  Q("logical", "Seating", "Medium", "Five friends sit in a row. A is at the left end, B is second from the left, C sits immediately to the right of B, and D is at the right end. Who sits second from the right?", ["B", "C", "D", "E"], 3, "The order is A, B, C, then the only remaining friend E, then D. Second from the right is E."),
  Q("logical", "Odd one out", "Easy", "Which number does not belong with the others: 8, 27, 64, 100, 125?", ["8", "64", "100", "125"], 2, "8, 27, 64 and 125 are perfect cubes (2^3, 3^3, 4^3, 5^3). 100 is a perfect square, not a cube."),
  Q("logical", "Analogies", "Medium", "Author is to Book as Composer is to:", ["Painting", "Symphony", "Stage", "Instrument"], 1, "An author creates a book; a composer creates a symphony. Both pairs are creator and creation."),
  Q("logical", "Puzzles", "Hard", "P runs faster than Q. Q runs faster than R. S runs slower than P but faster than R. Who is certainly the slowest?", ["P", "Q", "R", "S"], 2, "R is slower than Q and also slower than S, and P is faster than Q, so R is slower than everyone else regardless of how Q and S compare."),
  Q("logical", "Coding-decoding", "Medium", "In a code, CAT is written as 24, using letter positions A = 1 to Z = 26. How is DOG written in the same code?", ["24", "25", "26", "27"], 2, "CAT is 3 + 1 + 20 = 24, so the code adds letter positions. DOG is 4 + 15 + 7 = 26."),
  Q("verbal", "Synonyms", "Medium", "Choose the word closest in meaning to FRUGAL.", ["Wasteful", "Careful with money and resources", "Generous with gifts", "Very wealthy"], 1, "Frugal means economical: careful not to waste money, food or other resources."),
  Q("verbal", "Antonyms", "Easy", "Choose the opposite of VAGUE.", ["Unclear", "Precise", "Rough", "Distant"], 1, "Vague means not clearly expressed or definite; precise is its opposite."),
  Q("verbal", "One-word substitution", "Medium", "A person who can speak many languages is called a:", ["Polyglot", "Linguist only", "Orator", "Translator only"], 0, "A polyglot is someone who knows and uses several languages. A linguist studies language, which is not the same thing."),
  Q("verbal", "Spelling", "Easy", "Choose the correctly spelt word.", ["Accomodation", "Acommodation", "Accommodation", "Accommadation"], 2, "Accommodation has a double c and a double m."),
  Q("verbal", "Word usage", "Medium", "The scarf is the perfect ___ to her outfit.", ["compliment", "complement", "complements", "complimentary"], 1, "A complement completes or goes well with something. A compliment is praise."),
  Q("verbal", "Inference", "Hard", "A library extended its opening hours during exams, and visits rose by 30%. Which conclusion is best supported?", ["Students scored higher because of the longer hours", "Longer hours were associated with more library visits", "All students visited the library", "The library should stay open all night"], 1, "The passage only links longer hours with more visits. It says nothing about scores, every student, or all-night opening."),
];

/** Formula / rule cheat-sheet shown in Prepare, per section. */
export const APTITUDE_FORMULAS: Record<AptitudeSection, { title: string; lines: string[] }[]> = {
  quant: [
    { title: "Percentages & profit/loss", lines: ["Successive changes multiply: ×(1+a/100) × (1−b/100), never add them", "Profit % = profit / cost price × 100 (always on CP, not SP)", "Discount chain: SP = MP × (1−d1/100) × (1−d2/100)"] },
    { title: "Interest", lines: ["SI = P·r·t / 100", "CI − SI for 2 years = P(r/100)²", "Amount with CI = P(1 + r/100)^t"] },
    { title: "Time, work & pipes", lines: ["Rates add: 1/a + 1/b = combined rate per day", "Efficiency ratio is the inverse of time ratio", "Outlet pipe subtracts its rate"] },
    { title: "Speed, trains & boats", lines: ["km/h → m/s: multiply by 5/18", "Train crossing a pole: time = train length / speed; platform: add platform length", "Stream speed = (downstream − upstream) / 2"] },
    { title: "Averages, mixtures, probability", lines: ["New average problems: work with totals, not averages", "Mixture: fix the quantity that doesn't change (usually milk/solute)", "Without replacement: shrink both numerator and denominator"] },
  ],
  logical: [
    { title: "Series", lines: ["Check differences first, then ratios, then squares/cubes", "Growing gaps (+2, +3, +4…) and ×k±c patterns cover most OA series", "Letter series: convert to positions A=1 … Z=26"] },
    { title: "Coding & relations", lines: ["Test +1/−1 shifts and reverse-alphabet (A↔Z) first", "Blood relations: draw the family tree, mark generations", "Directions: sketch axes; opposite legs cancel"] },
    { title: "Syllogisms & sets", lines: ["All A are B + All B are C ⇒ All A are C (never the reverse)", "\"Some\" conclusions are the safe ones in mixed statements", "Neither = total − (A + B − both)"] },
    { title: "Ranking, calendar, clocks", lines: ["Total = rank from top + rank from bottom − 1", "Same weekday repeats every 7 days; odd-days method for longer spans", "Clock hands: minute 6°/min, hour 0.5°/min"] },
  ],
  verbal: [
    { title: "Grammar traps", lines: ["Each / neither / either / everyone → singular verb", "Senior / junior / superior / inferior + to (never than)", "Good at, interested in, depend on, capable of"] },
    { title: "Forms after key words", lines: ["Despite / in spite of + -ing form", "Doesn't / don't + base verb (doesn't like, not likes)", "Passive: be-verb in the same tense + past participle"] },
    { title: "Words that get confused", lines: ["Complement = completes; compliment = praise", "Principal = main/head; principle = rule", "Stationary = still; stationery = paper goods"] },
  ],
};

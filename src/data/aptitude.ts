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

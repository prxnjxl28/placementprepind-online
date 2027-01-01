import { COMPANIES } from "@/data/companies";
import { ROLES } from "@/data/roles";
import { INTERVIEW_TRACKS } from "@/data/tracks";
import { APTITUDE_BANK } from "@/data/aptitude";
import { MCQ_BANK, MCQ_POOLS } from "@/data/mcq-bank";

/**
 * Canonical question-bank count, derived from the actual data sources so
 * user-facing copy can never go stale against a hardcoded figure.
 * Breakdown (Phase 1 audit, 2027-01-01): company 1,240 + role 180 +
 * track 29 + aptitude 174 + MCQ bank 17 + MCQ pools 210 = 1,850 entries.
 */
export const QUESTION_BANK_BREAKDOWN = {
  company: COMPANIES.reduce((sum, c) => sum + c.questions.length, 0),
  role: ROLES.reduce((sum, r) => sum + r.questions.length, 0),
  track: INTERVIEW_TRACKS.reduce((sum, t) => sum + t.questions.length, 0),
  aptitude: APTITUDE_BANK.length,
  mcqBank: MCQ_BANK.length,
  mcqPools: Object.values(MCQ_POOLS).reduce((sum, pool) => sum + pool.length, 0),
} as const;

export const TOTAL_QUESTION_COUNT = Object.values(QUESTION_BANK_BREAKDOWN).reduce(
  (sum, n) => sum + n,
  0,
);

export const TOTAL_QUESTION_COUNT_LABEL = TOTAL_QUESTION_COUNT.toLocaleString("en-IN");

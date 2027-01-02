import { readFileSync } from "node:fs";
import path from "node:path";
import { dbState } from "./db.js";
import { Question } from "../models/index.js";
// Curated seed subset served when the staging DB has no seeded bank yet
// (Phase 9.1). Shared by the question routes and Phase 9.2 progress
// validation so both agree on which stableIds actually exist.
export const seed: any[] = JSON.parse(
  readFileSync(path.resolve(process.cwd(), "../../packages/content/seed-questions.json"), "utf8"),
).items;
export const seedIds = new Set<string>(seed.map(i => i.stableId));
export async function questionExists(stableId: string): Promise<boolean> {
  if (seedIds.has(stableId)) return true;
  if (dbState() !== "connected") return false;
  return !!(await Question.exists({ stableId, status: "published" }));
}
export async function existingQuestionIds(ids: string[]): Promise<Set<string>> {
  const found = new Set(ids.filter(id => seedIds.has(id)));
  const rest = ids.filter(id => !found.has(id));
  if (rest.length && dbState() === "connected") {
    const rows = await Question.find({ stableId: { $in: rest }, status: "published" }).select("stableId").lean();
    for (const r of rows as any[]) found.add(r.stableId);
  }
  return found;
}

// Seed staging DB from packages/content/seed-questions.json (curated subset).
// Usage: MONGODB_URI=... node apps/api/scripts/seed-questions.mjs
// Refuses production-looking URIs. Idempotent upsert by stableId.
import { readFileSync } from "node:fs";
import mongoose from "mongoose";
const uri = process.env.MONGODB_URI;
if (!uri) { console.error("MONGODB_URI required"); process.exit(1); }
if (/prod/i.test(uri)) { console.error("Refusing production-looking URI"); process.exit(1); }
const { items } = JSON.parse(readFileSync(new URL("../../../packages/content/seed-questions.json", import.meta.url), "utf8"));
await mongoose.connect(uri);
const col = mongoose.connection.collection("questions");
let n = 0;
for (const item of items) { await col.updateOne({ stableId: item.stableId }, { $set: item }, { upsert: true }); n++; }
console.log(`seeded ${n} questions`);
await mongoose.disconnect();

import mongoose from "mongoose";
import { env } from "./env.js";
export type DbState = "connected" | "fallback" | "disconnected";
let state: DbState = "fallback";
export async function connectDb(uri: string = env.MONGODB_URI, retries = 3): Promise<DbState> {
  if (!uri) { state = "fallback"; return state; }
  if (mongoose.connection.readyState === 1) { state = "connected"; return state; }
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000, connectTimeoutMS: 5000, maxPoolSize: 10 });
      state = "connected"; return state;
    } catch (err) {
      state = "disconnected";
      console.error("MongoDB connect failed:", err instanceof Error ? err.message.replace(/mongodb(\+srv)?:\/\/[^@\s]+@/g, "mongodb$1://***@") : "unknown error");
      if (attempt < retries) await new Promise(r => setTimeout(r, 250 * attempt));
    }
  }
  return state;
}
export const dbState = (): DbState => mongoose.connection.readyState === 1 ? "connected" : state;
export async function disconnectDb() { await mongoose.disconnect().catch(()=>{}); state = "fallback"; }
export function installGracefulShutdown(server: { close: (cb?: () => void) => void }) {
  let closing = false;
  const shutdown = () => { if (closing) return; closing = true; server.close(async () => { await disconnectDb(); process.exit(0); }); setTimeout(() => process.exit(1), 10000).unref(); };
  process.once("SIGTERM", shutdown); process.once("SIGINT", shutdown);
}

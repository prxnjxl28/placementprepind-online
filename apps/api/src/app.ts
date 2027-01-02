
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { corsOrigins } from "./lib/env.js";
import { errorHandler, notFound, requestId } from "./middleware/index.js";
import { v1 } from "./routes/v1.js";
export function createApp(){
  const app=express();
  app.disable("x-powered-by");
  // Render/Cloudflare terminate TLS in front of the app: without this
  // req.ip is the proxy address and every user shares one rate-limit bucket.
  app.set("trust proxy", 1);
  app.use(helmet()); app.use(requestId);
  app.use(cors({ origin:(origin,cb)=>{ if(!origin||corsOrigins.includes(origin)) return cb(null,true); cb(Object.assign(new Error("CORS origin not allowed"), { status: 403, code: "cors_forbidden" })); }, credentials:true }));
  app.use(express.json({ limit:"64kb" }));
  app.use("/api/v1", v1);
  app.use(notFound); app.use(errorHandler);
  return app;
}

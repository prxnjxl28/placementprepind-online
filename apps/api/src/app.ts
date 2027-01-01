
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { corsOrigins } from "./lib/env.js";
import { errorHandler, notFound, requestId } from "./middleware/index.js";
import { v1 } from "./routes/v1.js";
export function createApp(){
  const app=express();
  app.disable("x-powered-by");
  app.use(helmet()); app.use(requestId);
  app.use(cors({ origin:(origin,cb)=>{ if(!origin||corsOrigins.includes(origin)) return cb(null,true); cb(new Error("CORS origin not allowed")); }, credentials:true }));
  app.use(express.json({ limit:"64kb" }));
  app.use("/api/v1", v1);
  app.use(notFound); app.use(errorHandler);
  return app;
}


import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { createApp } from "../src/app.js";
let server:Server, base="";
before(async()=>{ server=createApp().listen(0); await new Promise(r=>server.once("listening",r)); base=`http://127.0.0.1:${(server.address() as any).port}`; });
after(()=>server.close());
test("health", async()=>{ const r=await fetch(`${base}/api/v1/health`); assert.equal(r.status,200); const j:any=await r.json(); assert.equal(j.status,"ok"); assert.ok(r.headers.get("x-request-id")); });
test("stats derived from manifest = 1850", async()=>{ const j:any=await (await fetch(`${base}/api/v1/content/stats`)).json(); assert.equal(j.totalQuestions,1850); assert.equal(j.distinctQuestions,1842); assert.equal(j.source,"seed-manifest"); });
test("questions validation rejects bad limit", async()=>{ const r=await fetch(`${base}/api/v1/questions?limit=9999`); assert.equal(r.status,400); });
test("ai score honest 503 without key", async()=>{ const r=await fetch(`${base}/api/v1/ai/score`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({question:"Q",answer:"A"})}); assert.equal(r.status,503); });
test("404 central error shape", async()=>{ const r=await fetch(`${base}/api/v1/nope`); assert.equal(r.status,404); const j:any=await r.json(); assert.equal(j.error.code,"not_found"); });
test("auth endpoints honest 503 when database unavailable (no fake auth)", async()=>{
  const r=await fetch(`${base}/api/v1/auth/login`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({email:"a@example.com",password:"password1234"})});
  assert.equal(r.status,503); const j:any=await r.json(); assert.equal(j.error.code,"database_unavailable");
});

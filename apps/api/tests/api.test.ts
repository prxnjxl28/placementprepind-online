
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { createApp } from "../src/app.js";
let server:Server, base="";
before(async()=>{ server=createApp().listen(0); await new Promise(r=>server.once("listening",r)); base=`http://127.0.0.1:${(server.address() as any).port}`; });
after(()=>server.close());
test("health", async()=>{ const r=await fetch(`${base}/api/v1/health`); assert.equal(r.status,200); const j:any=await r.json(); assert.equal(j.status,"ok"); assert.ok(r.headers.get("x-request-id")); });
test("stats honest: reachable seed vs manifest bank labelled separately", async()=>{ const j:any=await (await fetch(`${base}/api/v1/content/stats`)).json(); assert.equal(j.reachableQuestions,36); assert.equal(j.totalQuestions,36); assert.equal(j.manifestQuestions,1964); assert.equal(j.source,"seed-manifest"); });
test("questions list never exposes answer keys/explanations", async()=>{ const j:any=await (await fetch(`${base}/api/v1/questions?limit=100`)).json(); assert.equal(j.total,36); for(const i of j.items){ assert.ok(!("answerIndex" in i)); assert.ok(!("explain" in i)); assert.ok(!("correctIndex" in i)); } });
test("pagination stable, no duplicates across pages", async()=>{ const ids:string[]=[]; for(const off of [0,12,24]){ const j:any=await (await fetch(`${base}/api/v1/questions?limit=12&offset=${off}`)).json(); assert.equal(j.total,36); ids.push(...j.items.map((i:any)=>i.stableId)); } assert.equal(ids.length,36); assert.equal(new Set(ids).size,36); const past:any=await (await fetch(`${base}/api/v1/questions?limit=12&offset=36`)).json(); assert.equal(past.items.length,0); });
test("filters work with pagination", async()=>{ const j:any=await (await fetch(`${base}/api/v1/questions?topic=DSA&level=Easy&limit=2&offset=0`)).json(); assert.ok(j.total>=2); assert.ok(j.items.every((i:any)=>i.topic==="DSA"&&i.level==="Easy")); const j2:any=await (await fetch(`${base}/api/v1/questions?topic=DSA&level=Easy&limit=2&offset=2`)).json(); assert.ok(!j.items.some((a:any)=>j2.items.some((b:any)=>b.stableId===a.stableId))); const s:any=await (await fetch(`${base}/api/v1/questions?q=binary`)).json(); assert.ok(s.items.some((i:any)=>i.stableId==="q1")); const none:any=await (await fetch(`${base}/api/v1/questions?q=zzzznomatch`)).json(); assert.equal(none.total,0); assert.equal(none.items.length,0); });
test("answer revealed only after submission", async()=>{ const post=(b:any)=>fetch(`${base}/api/v1/questions/q1/answer`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(b)});
  const wrong:any=await (await post({selectedIndex:0})).json(); assert.equal(wrong.correct,false); assert.equal(wrong.correctIndex,1); assert.ok(wrong.explain.length>0);
  const right:any=await (await post({selectedIndex:1})).json(); assert.equal(right.correct,true);
  assert.equal((await fetch(`${base}/api/v1/questions/nope/answer`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({selectedIndex:0})})).status,404); });
test("questions validation rejects bad limit", async()=>{ const r=await fetch(`${base}/api/v1/questions?limit=9999`); assert.equal(r.status,400); });
test("ai score honest 503 without key", async()=>{ const r=await fetch(`${base}/api/v1/ai/score`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({question:"Q",answer:"A"})}); assert.equal(r.status,503); });
test("404 central error shape", async()=>{ const r=await fetch(`${base}/api/v1/nope`); assert.equal(r.status,404); const j:any=await r.json(); assert.equal(j.error.code,"not_found"); });
test("auth endpoints honest 503 when database unavailable (no fake auth)", async()=>{
  const r=await fetch(`${base}/api/v1/auth/login`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({email:"a@example.com",password:"password1234"})});
  assert.equal(r.status,503); const j:any=await r.json(); assert.equal(j.error.code,"database_unavailable");
});

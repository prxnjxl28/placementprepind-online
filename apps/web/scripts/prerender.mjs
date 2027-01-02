
// SEO prerender (Phase 2 foundation): emits static HTML per public route with
// title/meta/canonical/OG + sitemap.xml + robots.txt. Full content prerender
// parity for all 72 routes is the Phase 3 gate; URLs keep trailing slashes.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
const SITE="https://www.placementprepind.online";
const ROUTES=[
 ["/","PlacementPrep India — Free Voice Mock Interviews for Indian Campus Placements","Free spoken mock interviews for Indian campus placements. AI scoring runs when the AI service is available; otherwise clearly labelled keyword-based practice feedback runs in your browser.",true],
 ["/companies/","Company-wise Placement Preparation — PlacementPrep India","Prepare company by company for Indian campus placements.",true],
 ["/roles/","Role-wise Placement Preparation — PlacementPrep India","Prepare by job role for Indian campus placements.",true],
 ["/tracks/","Interview Tracks — PlacementPrep India","Technical and HR interview tracks with practice questions.",true],
 ["/guides/","Placement Guides — PlacementPrep India","Guides for Indian campus placement preparation.",true],
 ["/questions/","Question Bank — PlacementPrep India","Search and filter placement practice questions by topic and difficulty.",true],
 ["/mock-interview/","Voice & Text Mock Interview Simulator — PlacementPrep India","Practise mock interviews out loud with labelled keyword-based practice feedback when AI is unavailable.",true],
 ["/login/","Sign in — PlacementPrep India","Sign in to your account.",false],
 ["/register/","Create account — PlacementPrep India","Create your account.",false],
 ["/forgot-password/","Reset password — PlacementPrep India","Reset your password.",false],
 ["/dashboard/","Dashboard — PlacementPrep India","Your practice progress.",false],
 ["/about/","About — PlacementPrep India","About PlacementPrep India.",true],
 ["/privacy/","Privacy — PlacementPrep India","How PlacementPrep India handles your data.",true],
];
const dist=path.resolve("dist"); const shell=await readFile(path.join(dist,"index.html"),"utf8");
for(const [route,title,desc,index] of ROUTES){
  const head=`<title>${title}</title><meta name="description" content="${desc}"/><link rel="canonical" href="${SITE}${route}"/><meta property="og:title" content="${title}"/><meta property="og:description" content="${desc}"/><meta property="og:url" content="${SITE}${route}"/>${index?"":'<meta name="robots" content="noindex"/>'}<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"WebSite",name:"PlacementPrep India",url:SITE})}</script>`;
  const html=shell.replace(/<title>.*?<\/title>/,head);
  const dir=route==="/"?dist:path.join(dist,route); await mkdir(dir,{recursive:true}); await writeFile(path.join(dir,"index.html"),html);
}
const urls=ROUTES.filter(r=>r[3]).map(r=>`  <url><loc>${SITE}${r[0]}</loc></url>`).join("\n");
await writeFile(path.join(dist,"sitemap.xml"),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
await writeFile(path.join(dist,"robots.txt"),`User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`prerendered ${ROUTES.length} routes`);

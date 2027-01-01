
export interface RouteSeo { path:string; title:string; description:string; index?:boolean }
export const SITE = "https://www.placementprepind.online";
export const ROUTES: RouteSeo[] = [
 { path:"/", title:"PlacementPrep India — Free Voice Mock Interviews for Indian Campus Placements", description:"Free spoken mock interviews for Indian campus placements. AI scoring runs when the AI service is available; otherwise clearly labelled keyword-based practice feedback runs in your browser." },
 { path:"/companies/", title:"Company-wise Placement Preparation — PlacementPrep India", description:"Prepare company by company for Indian campus placements." },
 { path:"/roles/", title:"Role-wise Placement Preparation — PlacementPrep India", description:"Prepare by job role for Indian campus placements." },
 { path:"/tracks/", title:"Interview Tracks — PlacementPrep India", description:"Technical and HR interview tracks with practice questions." },
 { path:"/guides/", title:"Placement Guides — PlacementPrep India", description:"Guides for Indian campus placement preparation." },
 { path:"/mock-interview/", title:"Voice & Text Mock Interview Simulator — PlacementPrep India", description:"Practise mock interviews out loud. AI scoring runs when the AI service is available; otherwise labelled keyword-based practice feedback." },
 { path:"/dashboard/", title:"Dashboard — PlacementPrep India", description:"Your practice progress.", index:false },
 { path:"/about/", title:"About — PlacementPrep India", description:"About PlacementPrep India." },
 { path:"/privacy/", title:"Privacy — PlacementPrep India", description:"How PlacementPrep India handles your data." },
];

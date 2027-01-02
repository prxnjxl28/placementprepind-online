import type { AuthProviders, ContentStats, Health, PublicUser } from "@placementprep/shared";
export const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "/api/v1";
const BASE = API_BASE;
export class ApiError extends Error { constructor(public status: number, message: string) { super(message); } }
function csrfToken(): string {
  const match = document.cookie.split(";").map(s => s.trim()).find(s => s.startsWith("pp_csrf="));
  return match ? decodeURIComponent(match.slice("pp_csrf=".length)) : "";
}
// A stalled connection must never leave a button on "Please wait…"
// forever (Phase 7B: a valid verification link hung the UI while the
// server had already consumed the token). Every request times out.
export const REQUEST_TIMEOUT_MS = 20000;
async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const method = init.method ?? "GET";
  const headers: Record<string,string> = { ...(init.body ? { "content-type": "application/json" } : {}) };
  if (!["GET","HEAD"].includes(method)) headers["x-csrf-token"] = csrfToken();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let r: Response;
  try {
    r = await fetch(`${BASE}${path}`, { ...init, method, headers, credentials: "include", signal: controller.signal });
  } catch (err: any) {
    if (err?.name === "AbortError") throw new ApiError(0, "The request timed out. Check your connection and try again.");
    throw new ApiError(0, "Could not reach the server. Check your connection and try again.");
  } finally { clearTimeout(timer); }
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new ApiError(r.status, body?.error?.message ?? `Request failed (${r.status}).`);
  return body as T;
}
const post = <T,>(path: string, data?: unknown) => request<T>(path, { method: "POST", body: data ? JSON.stringify(data) : undefined });
export const api = {
  health: () => request<Health>("/health"),
  stats: () => request<ContentStats>("/content/stats"),
  register: (data: { email: string; password: string; displayName: string }) => post<{ user: PublicUser; emailVerification: "sent" | "not_configured" | "failed" }>("/auth/register", data),
  login: (data: { email: string; password: string }) => post<{ user: PublicUser }>("/auth/login", data),
  logout: () => post<{ ok: boolean }>("/auth/logout"),
  me: () => request<{ user: PublicUser }>("/auth/me"),
  requestVerification: (email: string) => post<{ ok: boolean; message: string }>("/auth/verify-email/request", { email }),
  confirmVerification: (token: string) => post<{ ok: boolean; emailVerified: boolean }>("/auth/verify-email/confirm", { token }),
  requestPasswordReset: (email: string) => post<{ ok: boolean; message: string }>("/auth/password-reset/request", { email }),
  confirmPasswordReset: (token: string, password: string) => post<{ ok: boolean }>("/auth/password-reset/confirm", { token, password }),
  providers: () => request<AuthProviders>("/auth/providers"),
  requestEmailOtp: (email: string) => post<{ ok: boolean; message: string }>("/auth/email-otp/request", { email }),
  verifyEmailOtp: (email: string, code: string, displayName?: string) =>
    post<{ user: PublicUser }>("/auth/email-otp/verify", { email, code, ...(displayName ? { displayName } : {}) }),
  profile: () => request<any>("/users/profile"),
  updateProfile: (data: unknown) => request<any>("/users/profile", { method: "PUT", body: JSON.stringify(data) }),
  dashboard: () => request<any>("/dashboard"),
  interviews: (page = 1) => request<any>(`/interviews?page=${page}&limit=10`),
  saveInterview: (data: unknown) => post<any>("/interviews", data),
  questions: (qs = "") => request<any>(`/questions${qs}`),
  answerQuestion: (id: string, selectedIndex: number) => post<{correct:boolean;correctIndex:number;explain:string}>(`/questions/${id}/answer`, { selectedIndex }),
  questionState: () => request<any>("/users/question-state"),
  syncQuestionState: (data: unknown) => post<any>("/users/question-state/sync", data),
  setQuestionProgress: (id: string, correct: boolean, selectedIndex?: number) =>
    request<any>(`/users/question-state/progress/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify({ correct, selectedIndex }) }),
  setBookmark: (id: string, bookmarked: boolean) =>
    request<any>(`/users/question-state/bookmarks/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify({ bookmarked }) }),
  mockQuestions: (role: string, difficulty: string) => request<any>(`/mock/questions?role=${encodeURIComponent(role)}&difficulty=${encodeURIComponent(difficulty)}`),
  mockScore: (answers: unknown) => post<any>("/mock/score", { answers }),
  interview: (id: string) => request<any>(`/interviews/${encodeURIComponent(id)}`),
  questionPage: (p: {q?:string;topic?:string;level?:string;company?:string;limit:number;offset:number}) => { const s=new URLSearchParams(); Object.entries(p).forEach(([k,v])=>{ if(v!==undefined&&v!=="") s.set(k,String(v)); }); return request<{items:any[];total:number;source:string;note?:string}>(`/questions?${s}`); },
};

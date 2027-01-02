import type { AuthProviders, ContentStats, Health, PublicUser } from "@placementprep/shared";
export const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "/api/v1";
const BASE = API_BASE;
export class ApiError extends Error { constructor(public status: number, message: string) { super(message); } }
function csrfToken(): string {
  const match = document.cookie.split(";").map(s => s.trim()).find(s => s.startsWith("pp_csrf="));
  return match ? decodeURIComponent(match.slice("pp_csrf=".length)) : "";
}
async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const method = init.method ?? "GET";
  const headers: Record<string,string> = { ...(init.body ? { "content-type": "application/json" } : {}) };
  if (!["GET","HEAD"].includes(method)) headers["x-csrf-token"] = csrfToken();
  const r = await fetch(`${BASE}${path}`, { ...init, method, headers, credentials: "include" });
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
};

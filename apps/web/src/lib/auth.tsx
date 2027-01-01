import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { PublicUser } from "@placementprep/shared";
import { api, ApiError } from "./api";
type AuthState = { user: PublicUser | null; loading: boolean; sessionExpired: boolean; setUser: (u: PublicUser | null) => void; logout: () => Promise<void> };
const Ctx = createContext<AuthState>({ user: null, loading: true, sessionExpired: false, setUser: () => {}, logout: async () => {} });
export const useAuth = () => useContext(Ctx);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);
  useEffect(() => {
    // A 401 on first load just means "not signed in" — only call it
    // expired if this browser previously had a session.
    const hadSession = (() => { try { return localStorage.getItem("pp_had_session") === "1"; } catch { return false; } })();
    api.me().then(r => setUser(r.user)).catch((e) => { if (hadSession && e instanceof ApiError && e.status === 401) setSessionExpired(true); }).finally(() => setLoading(false));
  }, []);
  const setUserAndFlag = (u: PublicUser | null) => { try { u ? localStorage.setItem("pp_had_session", "1") : localStorage.removeItem("pp_had_session"); } catch {} setUser(u); if (u) setSessionExpired(false); };
  const logout = async () => { try { await api.logout(); } finally { setUserAndFlag(null); setSessionExpired(false); } };
  return <Ctx.Provider value={{ user, loading, sessionExpired, setUser: setUserAndFlag, logout }}>{children}</Ctx.Provider>;
}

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
    api.me().then(r => setUser(r.user)).catch((e) => { if (e instanceof ApiError && e.status === 401) setSessionExpired(true); }).finally(() => setLoading(false));
  }, []);
  const logout = async () => { try { await api.logout(); } finally { setUser(null); } };
  return <Ctx.Provider value={{ user, loading, sessionExpired, setUser, logout }}>{children}</Ctx.Provider>;
}

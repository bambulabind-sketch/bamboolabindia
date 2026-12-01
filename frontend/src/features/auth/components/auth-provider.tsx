'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { api, rememberCSRF } from '@/lib/api/account-client';
import type { AccountUser } from '@/features/account/types/account.types';
interface SessionData { user: AccountUser | null; csrfToken: string | null; recoveryCode?: string }
interface AuthContextValue { user: AccountUser | null; loading: boolean; recoveryCode: string | null; accept: (data: SessionData) => void; refresh: () => Promise<void>; dismissRecovery: () => void; logout: () => Promise<void> }
const Context = createContext<AuthContextValue | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AccountUser | null>(null), [loading, setLoading] = useState(true), [recoveryCode, setRecoveryCode] = useState<string | null>(null);
  const generation = useRef(0);
  const accept = useCallback((data: SessionData) => { generation.current++; setUser(data.user); setLoading(false); rememberCSRF(data.csrfToken); if (data.recoveryCode) setRecoveryCode(data.recoveryCode); }, []);
  const refresh = useCallback(async () => {
    const version = generation.current;
    try { const data = await api<SessionData>('/auth/session'); if (version === generation.current) accept(data); }
    finally { if (version === generation.current) setLoading(false); }
  }, [accept]);
  useEffect(() => {
    void refresh().catch(() => setLoading(false));
    const unauthorized = () => { generation.current++; setUser(null); setLoading(false); rememberCSRF(null); };
    const focus = () => { void refresh().catch(() => {}); };
    window.addEventListener('commerce:unauthorized', unauthorized); window.addEventListener('focus', focus);
    return () => { window.removeEventListener('commerce:unauthorized', unauthorized); window.removeEventListener('focus', focus); };
  }, [refresh]);
  const logout = async () => { await api('/auth/logout', { method: 'POST' }); generation.current++; setUser(null); setRecoveryCode(null); rememberCSRF(null); };
  return <Context.Provider value={{ user, loading, recoveryCode, accept, refresh, dismissRecovery: () => setRecoveryCode(null), logout }}>{children}</Context.Provider>;
}
export function useAuth() { const context = useContext(Context); if (!context) throw new Error('AuthProvider is required'); return context; }

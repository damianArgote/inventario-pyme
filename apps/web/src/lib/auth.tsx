'use client';

import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { api, tokenStore } from '@/lib/api';

// ─── Types ───────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  name: string;
  email: string;
  role: { id: string; name: string };
}

export interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

// ─── Provider ────────────────────────────────────────────────────────────────
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // ── On mount: try to load user from existing token ──────────────────────
  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const token = tokenStore.getAccessToken();
      if (!token) {
        if (!cancelled) setIsLoading(false);
        return;
      }

      try {
        const { data } = await api.get<User>('/auth/me');
        if (!cancelled) setUser(data);
      } catch {
        tokenStore.clearTokens();
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // ── Login ──────────────────────────────────────────────────────────────
  const login = useCallback(
    async (email: string, password: string) => {
      const { data } = await api.post<{ accessToken: string; refreshToken: string }>(
        '/auth/login',
        { email, password },
      );

      tokenStore.setTokens(data.accessToken, data.refreshToken);

      // Schedule auto-refresh based on JWT exp
      try {
        const payload = JSON.parse(atob(data.accessToken.split('.')[1])) as { exp?: number };
        if (payload.exp) {
          const expiresInMs = payload.exp * 1000 - Date.now();
          tokenStore.scheduleRefresh(expiresInMs);
        }
      } catch {
        // Ignore
      }

      // Fetch user profile
      const { data: profile } = await api.get<User>('/auth/me');
      setUser(profile);
      router.push('/dashboard');
    },
    [router],
  );

  // ── Logout ─────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    const rt = tokenStore.getRefreshToken();
    try {
      if (rt) {
        await api.post('/auth/logout', { refreshToken: rt });
      }
    } catch {
      // Ignore — clear locally regardless
    } finally {
      tokenStore.clearTokens();
      setUser(null);
      router.push('/login');
    }
  }, [router]);

  // ── Memoized value ─────────────────────────────────────────────────────
  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      logout,
    }),
    [user, isLoading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

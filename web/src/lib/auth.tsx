import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { ApiError, get, getToken, post, setToken, setUnauthorizedHandler } from '../api/client';
import type { User } from '../api/types';

interface AuthState {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  loginDemo: () => Promise<void>;
  logout: () => void;
  /** Falha ao carregar a sessão que não é 401 (servidor fora do ar). */
  error: unknown;
  retry: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [token, setTokenState] = useState(getToken);

  const logout = useCallback(() => {
    setToken(null);
    setTokenState(null);
    qc.clear();
  }, [qc]);

  useEffect(() => setUnauthorizedHandler(logout), [logout]);

  // 401 = sessão inválida (o client já desloga). Outros erros (ex.: servidor acordando) não são motivo para sair:
  // tenta de novo e, se continuar falhando, a tela mostra o erro com "Tentar de novo".
  const me = useQuery({
    queryKey: ['me', token],
    queryFn: () => get<User>('/auth/me'),
    enabled: Boolean(token),
    retry: (count, err) => !(err instanceof ApiError && err.status === 401) && count < 3,
  });

  const finish = (res: { token: string }) => {
    setToken(res.token);
    setTokenState(res.token);
  };

  const value: AuthState = {
    user: token ? (me.data ?? null) : null,
    loading: Boolean(token) && me.isLoading,
    login: async (email, password) => finish(await post<{ token: string }>('/auth/login', { email, password })),
    register: async (name, email, password) => finish(await post<{ token: string }>('/auth/register', { name, email, password })),
    loginDemo: async () => finish(await post<{ token: string }>('/auth/demo', {})),
    logout,
    error: token ? me.error : null,
    retry: () => void me.refetch(),
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth fora do AuthProvider');
  return ctx;
}

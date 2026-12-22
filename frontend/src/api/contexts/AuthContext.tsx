"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  registerUnauthorizedHandler,
  resetUnauthorizedGuard,
} from "../client/interceptors";
import {
  getCurrentUser,
  login as loginRequest,
  logout as logoutRequest,
} from "../services/auth/auth.service";
import type { AuthUser, LoginCredentials } from "../types/api.types";
import {
  type ApiClientError,
  isApiClientError,
  parseApiError,
} from "../utils/errorHandler";

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isAdmin: boolean;
  error: ApiClientError | null;
  login: (credentials: LoginCredentials) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<AuthUser | null>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export interface AuthProviderProps {
  children: ReactNode;
  /**
   * When true, checks `/api/auth/me` once on mount to hydrate the session
   * from the HttpOnly cookie. Defaults to false on public portfolio pages to
   * avoid unnecessary 401 requests until an auth-aware route opts in.
   */
  checkSessionOnMount?: boolean;
}

export function AuthProvider({
  children,
  checkSessionOnMount = false,
}: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(checkSessionOnMount);
  const [error, setError] = useState<ApiClientError | null>(null);

  // Deduplicates concurrent session checks (e.g., React Strict Mode double-mount).
  const inFlightSessionCheck = useRef<Promise<AuthUser | null> | null>(null);
  const hasCheckedOnMount = useRef(false);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
    if (inFlightSessionCheck.current) {
      return inFlightSessionCheck.current;
    }

    const request = (async (): Promise<AuthUser | null> => {
      try {
        const response = await getCurrentUser();
        setUser(response.user);
        setError(null);
        resetUnauthorizedGuard();
        return response.user;
      } catch (err) {
        const apiError = parseApiError(err);
        setUser(null);
        if (apiError.status !== 401) {
          setError(apiError);
        }
        return null;
      } finally {
        setIsLoading(false);
        inFlightSessionCheck.current = null;
      }
    })();

    inFlightSessionCheck.current = request;
    return request;
  }, []);

  const login = useCallback(
    async (credentials: LoginCredentials): Promise<AuthUser> => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await loginRequest(credentials);
        setUser(response.user);
        resetUnauthorizedGuard();
        return response.user;
      } catch (err) {
        const apiError = parseApiError(err);
        setUser(null);
        setError(apiError);
        throw apiError;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const logout = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      await logoutRequest();
    } catch (err) {
      const apiError = parseApiError(err);
      // Clear local auth state even if session was already expired (401).
      if (!isApiClientError(apiError) || apiError.status !== 401) {
        setError(apiError);
      }
    } finally {
      setUser(null);
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      setUser(null);
    });

    return () => {
      registerUnauthorizedHandler(null);
    };
  }, []);

  useEffect(() => {
    if (!checkSessionOnMount || hasCheckedOnMount.current) {
      return;
    }
    hasCheckedOnMount.current = true;
    void refreshUser();
  }, [checkSessionOnMount, refreshUser]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
      isAdmin: user?.role === "ADMIN",
      error,
      login,
      logout,
      refreshUser,
      clearError,
    }),
    [user, isLoading, error, login, logout, refreshUser, clearError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

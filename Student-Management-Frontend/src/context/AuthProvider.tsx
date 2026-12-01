import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from "react";
import { setUnauthorizedHandler } from "../services/apiClient";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  clearAuthMessages,
  expireSession,
  login as loginThunk,
  logout as logoutThunk,
  register as registerThunk,
  restoreSession,
} from "../store/authSlice";
import type { AuthUser, RegisterPayload, Role } from "../types/api";

/**
 * The starter AuthProvider, now a thin Context facade over the Redux auth slice.
 * Redux owns the state, SecureStore owns persistence, this Context only gives screens a
 * convenient hook. (Fixes the starter bug where register() was declared as
 * (email, name, ...) but called as (name, email, ...): register now takes ONE object.)
 */
interface AuthContextType {
  user: AuthUser | null;
  role: Role | null;
  isAuthenticated: boolean;
  isStudent: boolean;
  isTeacher: boolean;
  /** true while the stored session is being restored at app start */
  isRestoring: boolean;
  /** true while a login / register request is running */
  isLoading: boolean;
  error: string | null;
  fieldErrors: Record<string, string> | null;
  notice: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (payload: RegisterPayload) => Promise<boolean>;
  logout: () => Promise<void>;
  clearMessages: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const auth = useAppSelector((s) => s.auth);

  // Restore the persisted session once, and force-logout whenever the API reports an invalid/expired JWT.
  useEffect(() => {
    setUnauthorizedHandler((code) => {
      dispatch(expireSession(code));
    });
    dispatch(restoreSession());
    return () => setUnauthorizedHandler(null);
  }, [dispatch]);

  const login = useCallback(
    async (email: string, password: string) => loginThunk.fulfilled.match(await dispatch(loginThunk({ email, password }))),
    [dispatch],
  );
  const register = useCallback(
    async (payload: RegisterPayload) => registerThunk.fulfilled.match(await dispatch(registerThunk(payload))),
    [dispatch],
  );
  const logout = useCallback(async () => {
    await dispatch(logoutThunk());
  }, [dispatch]);
  const clearMessages = useCallback(() => {
    dispatch(clearAuthMessages());
  }, [dispatch]);

  const isAuthenticated = !!auth.token && !!auth.user;
  const value = useMemo<AuthContextType>(
    () => ({
      user: auth.user,
      role: auth.user?.role ?? null,
      isAuthenticated,
      isStudent: isAuthenticated && auth.user?.role === "STUDENT",
      isTeacher: isAuthenticated && auth.user?.role === "TEACHER",
      isRestoring: auth.restoring,
      isLoading: auth.status === "loading",
      error: auth.error,
      fieldErrors: auth.fieldErrors,
      notice: auth.notice,
      login,
      register,
      logout,
      clearMessages,
    }),
    [auth, isAuthenticated, login, register, logout, clearMessages],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}

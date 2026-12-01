import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { authApi } from "../services/authApi";
import { setAuthToken, toApiProblem } from "../services/apiClient";
import { secureStorage } from "../services/secureStorage";
import type { ApiProblem, AuthUser, LoginResponse, RegisterPayload } from "../types/api";

/**
 * Single source of truth for authentication. The Context (AuthProvider) is only a thin facade over
 * this slice, so there is never a second, conflicting auth state.
 */
export interface AuthState {
  token: string | null;
  user: AuthUser | null;
  status: "idle" | "loading";
  /** true until the stored session has been checked at app start */
  restoring: boolean;
  error: string | null;
  fieldErrors: Record<string, string> | null;
  /** one-shot informational message (e.g. "Account created", "Session expired") */
  notice: string | null;
}

const initialState: AuthState = {
  token: null,
  user: null,
  status: "idle",
  restoring: true,
  error: null,
  fieldErrors: null,
  notice: null,
};

type Rejected = { rejectValue: ApiProblem };

export const login = createAsyncThunk<LoginResponse, { email: string; password: string }, Rejected>(
  "auth/login",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const res = await authApi.login(email.trim(), password);
      setAuthToken(res.token);
      await secureStorage.saveSession(res.token, JSON.stringify(res.user));
      return res;
    } catch (e) {
      return rejectWithValue(toApiProblem(e));
    }
  },
);

export const register = createAsyncThunk<AuthUser, RegisterPayload, Rejected>(
  "auth/register",
  async (payload, { rejectWithValue }) => {
    try {
      return await authApi.register({ ...payload, name: payload.name.trim(), email: payload.email.trim() });
    } catch (e) {
      return rejectWithValue(toApiProblem(e));
    }
  },
);

/** Runs once at app start: loads the token from SecureStore and validates it with GET /auth/me. */
export const restoreSession = createAsyncThunk<{ token: string; user: AuthUser } | null, void, Rejected>(
  "auth/restore",
  async (_, { rejectWithValue }) => {
    const token = await secureStorage.getToken();
    const userJson = await secureStorage.getUserJson();
    if (!token || !userJson) return null;
    setAuthToken(token);
    try {
      const user = await authApi.me();
      await secureStorage.saveSession(token, JSON.stringify(user));
      return { token, user };
    } catch (e) {
      const problem = toApiProblem(e);
      if (problem.status === 401) {
        setAuthToken(null);
        await secureStorage.clearSession();
        return rejectWithValue(problem); // expired / invalid token
      }
      // Server unreachable (offline, backend not started yet): keep the stored session;
      // the first real API call will force a logout if the token is no longer valid.
      try {
        return { token, user: JSON.parse(userJson) as AuthUser };
      } catch {
        setAuthToken(null);
        await secureStorage.clearSession();
        return null;
      }
    }
  },
);

/** User pressed "Log out": wipes the token and the stored user from SecureStore. */
export const logout = createAsyncThunk<void, void>("auth/logout", async () => {
  setAuthToken(null);
  await secureStorage.clearSession();
});

/** Called by the Axios 401 interceptor when a token is rejected (expired / invalid). */
export const expireSession = createAsyncThunk<boolean, string | undefined>(
  "auth/expire",
  async (_code, { getState }) => {
    const { auth } = getState() as { auth: AuthState };
    if (!auth.token) return false; // already logged out
    setAuthToken(null);
    await secureStorage.clearSession();
    return true;
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthMessages(state) {
      state.error = null;
      state.fieldErrors = null;
      state.notice = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // ---- login
      .addCase(login.pending, (state) => {
        state.status = "loading";
        state.error = null;
        state.fieldErrors = null;
        state.notice = null;
      })
      .addCase(login.fulfilled, (state, { payload }) => {
        state.status = "idle";
        state.token = payload.token;
        state.user = payload.user;
      })
      .addCase(login.rejected, (state, { payload, error }) => {
        state.status = "idle";
        state.error = payload?.message ?? error.message ?? "Login failed";
        state.fieldErrors = payload?.fieldErrors ?? null;
      })
      // ---- register
      .addCase(register.pending, (state) => {
        state.status = "loading";
        state.error = null;
        state.fieldErrors = null;
        state.notice = null;
      })
      .addCase(register.fulfilled, (state, { payload }) => {
        state.status = "idle";
        state.notice = `Account created for ${payload.email}. Please log in.`;
      })
      .addCase(register.rejected, (state, { payload, error }) => {
        state.status = "idle";
        state.error = payload?.message ?? error.message ?? "Registration failed";
        state.fieldErrors = payload?.fieldErrors ?? null;
      })
      // ---- session restore
      .addCase(restoreSession.fulfilled, (state, { payload }) => {
        state.restoring = false;
        if (payload) {
          state.token = payload.token;
          state.user = payload.user;
        }
      })
      .addCase(restoreSession.rejected, (state, { payload }) => {
        state.restoring = false;
        state.token = null;
        state.user = null;
        if (payload?.status === 401) state.notice = "Your session has expired. Please log in again.";
      })
      // ---- logout (immediate UI effect on pending)
      .addCase(logout.pending, (state) => {
        state.token = null;
        state.user = null;
        state.error = null;
        state.fieldErrors = null;
        state.notice = null;
      })
      // ---- expired / invalid token detected by the Axios interceptor
      .addCase(expireSession.fulfilled, (state, { payload }) => {
        if (payload) {
          state.token = null;
          state.user = null;
          state.notice = "Your session has expired. Please log in again.";
        }
      });
  },
});

export const { clearAuthMessages } = authSlice.actions;
export default authSlice.reducer;

import { api } from "./apiClient";
import type { AuthUser, LoginResponse, RegisterPayload } from "../types/api";

export const authApi = {
  login: (email: string, password: string) =>
    api.post<LoginResponse>("/api/v1/auth/login", { email, password }).then((r) => r.data),
  register: (payload: RegisterPayload) =>
    api.post<AuthUser>("/api/v1/auth/register", payload).then((r) => r.data),
  me: () => api.get<AuthUser>("/api/v1/auth/me").then((r) => r.data),
};

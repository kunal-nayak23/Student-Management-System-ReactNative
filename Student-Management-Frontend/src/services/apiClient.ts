import axios, { AxiosError } from "axios";
import { API_BASE_URL } from "../config/env";
import type { ApiProblem } from "../types/api";

/** The single, centralised Axios instance used by every API service. */
export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json", Accept: "application/json" },
});

// The token lives in this module-level holder (set by the auth slice) so that this file never
// has to import the Redux store (avoids circular imports).
let authToken: string | null = null;
export const setAuthToken = (token: string | null) => {
  authToken = token;
};

type UnauthorizedHandler = (code?: string) => void;
let unauthorizedHandler: UnauthorizedHandler | null = null;
export const setUnauthorizedHandler = (handler: UnauthorizedHandler | null) => {
  unauthorizedHandler = handler;
};

api.interceptors.request.use((config) => {
  if (authToken) config.headers.set("Authorization", `Bearer ${authToken}`);
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ code?: string }>) => {
    // A 401 on a request that carried a token means the JWT expired / is invalid -> force logout.
    if (error.response?.status === 401 && authToken) {
      unauthorizedHandler?.(error.response.data?.code);
    }
    return Promise.reject(error);
  },
);

/** Converts any thrown value into a serialisable, user-friendly ApiProblem. */
export function toApiProblem(error: unknown): ApiProblem {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string; code?: string; fieldErrors?: Record<string, string> }
      | undefined;
    if (error.response) {
      return {
        message: data?.message ?? `Request failed (HTTP ${error.response.status})`,
        code: data?.code,
        status: error.response.status,
        fieldErrors: data?.fieldErrors,
      };
    }
    if (error.code === "ECONNABORTED") {
      return { message: `The server at ${API_BASE_URL} took too long to respond.`, code: "TIMEOUT" };
    }
    return {
      message: `Cannot reach the server at ${API_BASE_URL}. Check that the backend is running and the API URL is correct.`,
      code: "NETWORK_ERROR",
    };
  }
  return { message: error instanceof Error ? error.message : "Unexpected error" };
}

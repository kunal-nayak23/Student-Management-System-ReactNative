import { api } from "./apiClient";
import type { Standing, StudentProfile } from "../types/api";

export const studentApi = {
  profile: () => api.get<StudentProfile>("/api/v1/students/me").then((r) => r.data),
  standing: () => api.get<Standing>("/api/v1/leaderboard/me").then((r) => r.data),
};

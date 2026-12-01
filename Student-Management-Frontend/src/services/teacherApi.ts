import { api } from "./apiClient";
import type {
  AwardPointsPayload,
  AwardPointsResult,
  PageResponse,
  PointTransaction,
  TeacherStudentEntry,
} from "../types/api";
import type { PageQuery } from "./leaderboardApi";

export const teacherApi = {
  students: ({ page, size, sortField, sortDir, q }: PageQuery) =>
    api
      .get<PageResponse<TeacherStudentEntry>>("/api/v1/teacher/students", {
        params: { page, size, sort: `${sortField},${sortDir}`, q: q || undefined },
      })
      .then((r) => r.data),
  award: (payload: AwardPointsPayload) =>
    api.post<AwardPointsResult>("/api/v1/teacher/points", payload).then((r) => r.data),
  history: (page: number, size: number, studentId?: number) =>
    api
      .get<PageResponse<PointTransaction>>("/api/v1/teacher/points/history", {
        params: { page, size, studentId },
      })
      .then((r) => r.data),
};

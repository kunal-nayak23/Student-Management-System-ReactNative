import { api } from "./apiClient";
import type { LeaderboardEntry, PageResponse, SortDir, SortField } from "../types/api";

export interface PageQuery {
  page: number;
  size: number;
  sortField: SortField;
  sortDir: SortDir;
  q?: string;
}

export const leaderboardApi = {
  list: ({ page, size, sortField, sortDir, q }: PageQuery) =>
    api
      .get<PageResponse<LeaderboardEntry>>("/api/v1/leaderboard", {
        params: { page, size, sort: `${sortField},${sortDir}`, q: q || undefined },
      })
      .then((r) => r.data),
};

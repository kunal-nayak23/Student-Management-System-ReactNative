import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { leaderboardApi, type PageQuery } from "../services/leaderboardApi";
import { toApiProblem } from "../services/apiClient";
import { expireSession, logout } from "./authSlice";
import { awardPoints } from "./teacherSlice";
import type { ApiProblem, LeaderboardEntry, PageResponse, SortDir, SortField } from "../types/api";

export interface LeaderboardState {
  items: LeaderboardEntry[];
  page: number;
  size: number;
  totalPages: number;
  totalElements: number;
  sortField: SortField;
  sortDir: SortDir;
  query: string;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  /** set after a point award so screens re-fetch authoritative ranks from the server */
  needsRefresh: boolean;
}

const initialState: LeaderboardState = {
  items: [],
  page: 0,
  size: 10,
  totalPages: 0,
  totalElements: 0,
  sortField: "totalPoints",
  sortDir: "desc",
  query: "",
  status: "idle",
  error: null,
  needsRefresh: false,
};

export const fetchLeaderboard = createAsyncThunk<
  { data: PageResponse<LeaderboardEntry>; query: PageQuery },
  Partial<PageQuery> | undefined,
  { rejectValue: ApiProblem }
>("leaderboard/fetch", async (args, { getState, rejectWithValue }) => {
  const s = (getState() as { leaderboard: LeaderboardState }).leaderboard;
  const query: PageQuery = {
    page: args?.page ?? s.page,
    size: args?.size ?? s.size,
    sortField: args?.sortField ?? s.sortField,
    sortDir: args?.sortDir ?? s.sortDir,
    q: args?.q ?? s.query,
  };
  try {
    return { data: await leaderboardApi.list(query), query };
  } catch (e) {
    return rejectWithValue(toApiProblem(e));
  }
});

/** Same ordering as the backend: points (dir) -> name ASC -> id ASC. */
export function sortLeaderboard(items: LeaderboardEntry[], field: SortField, dir: SortDir): LeaderboardEntry[] {
  const sign = dir === "desc" ? -1 : 1;
  return [...items].sort((a, b) => {
    const primary = field === "totalPoints" ? a.totalPoints - b.totalPoints : a.name.localeCompare(b.name);
    if (primary !== 0) return primary * sign;
    if (field === "totalPoints") {
      const byName = a.name.localeCompare(b.name);
      if (byName !== 0) return byName;
    }
    return a.studentId - b.studentId;
  });
}

const leaderboardSlice = createSlice({
  name: "leaderboard",
  initialState,
  reducers: {
    setSort(state, { payload }: PayloadAction<{ sortField: SortField; sortDir: SortDir }>) {
      state.sortField = payload.sortField;
      state.sortDir = payload.sortDir;
      state.page = 0;
    },
    markRefreshed(state) {
      state.needsRefresh = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLeaderboard.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchLeaderboard.fulfilled, (state, { payload }) => {
        const { data, query } = payload;
        state.status = "succeeded";
        state.items = data.content;
        state.page = data.page;
        state.size = data.size;
        state.totalPages = data.totalPages;
        state.totalElements = data.totalElements;
        state.sortField = query.sortField;
        state.sortDir = query.sortDir;
        state.query = query.q ?? "";
        state.needsRefresh = false;
      })
      .addCase(fetchLeaderboard.rejected, (state, { payload, error }) => {
        state.status = "failed";
        state.error = payload?.message ?? error.message ?? "Could not load the leaderboard";
      })
      // A teacher just awarded points: update the row and reorder the list right away.
      .addCase(awardPoints.fulfilled, (state, { payload }) => {
        const row = state.items.find((i) => i.studentId === payload.studentId);
        if (row) row.totalPoints = payload.newTotal;
        if (state.sortField === "totalPoints") {
          state.items = sortLeaderboard(state.items, state.sortField, state.sortDir);
          if (state.sortDir === "desc") {
            state.items.forEach((item, index) => {
              item.rank = state.page * state.size + index + 1;
            });
          }
        }
        state.needsRefresh = true;
      })
      .addCase(logout.pending, () => initialState)
      .addCase(expireSession.fulfilled, () => initialState);
  },
});

export const { setSort, markRefreshed } = leaderboardSlice.actions;
export default leaderboardSlice.reducer;

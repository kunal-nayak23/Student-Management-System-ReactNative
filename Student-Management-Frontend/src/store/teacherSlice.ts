import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { teacherApi } from "../services/teacherApi";
import { toApiProblem } from "../services/apiClient";
import type { PageQuery } from "../services/leaderboardApi";
import { expireSession, logout } from "./authSlice";
import type {
  ApiProblem,
  AwardPointsPayload,
  AwardPointsResult,
  PageResponse,
  PointTransaction,
  SortDir,
  SortField,
  TeacherStudentEntry,
} from "../types/api";

type Status = "idle" | "loading" | "succeeded" | "failed";

export interface TeacherState {
  students: TeacherStudentEntry[];
  studentsPage: { page: number; size: number; totalPages: number; totalElements: number };
  studentsQuery: { q: string; sortField: SortField; sortDir: SortDir };
  studentsStatus: Status;
  studentsError: string | null;

  history: PointTransaction[];
  historyPage: { page: number; size: number; totalPages: number; totalElements: number };
  historyStatus: Status;
  historyError: string | null;

  awardStatus: "idle" | "submitting" | "succeeded" | "failed";
  awardError: string | null;
  awardFieldErrors: Record<string, string> | null;
  lastAward: AwardPointsResult | null;
}

const initialState: TeacherState = {
  students: [],
  studentsPage: { page: 0, size: 10, totalPages: 0, totalElements: 0 },
  studentsQuery: { q: "", sortField: "totalPoints", sortDir: "desc" },
  studentsStatus: "idle",
  studentsError: null,
  history: [],
  historyPage: { page: 0, size: 10, totalPages: 0, totalElements: 0 },
  historyStatus: "idle",
  historyError: null,
  awardStatus: "idle",
  awardError: null,
  awardFieldErrors: null,
  lastAward: null,
};

type Rejected = { rejectValue: ApiProblem };

export const fetchTeacherStudents = createAsyncThunk<
  { data: PageResponse<TeacherStudentEntry>; query: PageQuery },
  Partial<PageQuery> | undefined,
  Rejected
>("teacher/fetchStudents", async (args, { getState, rejectWithValue }) => {
  const s = (getState() as { teacher: TeacherState }).teacher;
  const query: PageQuery = {
    page: args?.page ?? s.studentsPage.page,
    size: args?.size ?? s.studentsPage.size,
    sortField: args?.sortField ?? s.studentsQuery.sortField,
    sortDir: args?.sortDir ?? s.studentsQuery.sortDir,
    q: args?.q ?? s.studentsQuery.q,
  };
  try {
    return { data: await teacherApi.students(query), query };
  } catch (e) {
    return rejectWithValue(toApiProblem(e));
  }
});

export const fetchHistory = createAsyncThunk<
  PageResponse<PointTransaction>,
  { page?: number; size?: number; studentId?: number } | undefined,
  Rejected
>("teacher/fetchHistory", async (args, { getState, rejectWithValue }) => {
  const s = (getState() as { teacher: TeacherState }).teacher;
  try {
    return await teacherApi.history(args?.page ?? s.historyPage.page, args?.size ?? s.historyPage.size, args?.studentId);
  } catch (e) {
    return rejectWithValue(toApiProblem(e));
  }
});

/** Award (points > 0) or adjust (points < 0). Other slices react to its fulfilled action. */
export const awardPoints = createAsyncThunk<AwardPointsResult, AwardPointsPayload, Rejected>(
  "teacher/awardPoints",
  async (payload, { rejectWithValue }) => {
    try {
      return await teacherApi.award(payload);
    } catch (e) {
      return rejectWithValue(toApiProblem(e));
    }
  },
);

const teacherSlice = createSlice({
  name: "teacher",
  initialState,
  reducers: {
    clearAwardResult(state) {
      state.awardStatus = "idle";
      state.awardError = null;
      state.awardFieldErrors = null;
      state.lastAward = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTeacherStudents.pending, (state) => {
        state.studentsStatus = "loading";
        state.studentsError = null;
      })
      .addCase(fetchTeacherStudents.fulfilled, (state, { payload }) => {
        const { data, query } = payload;
        state.studentsStatus = "succeeded";
        state.students = data.content;
        state.studentsPage = { page: data.page, size: data.size, totalPages: data.totalPages, totalElements: data.totalElements };
        state.studentsQuery = { q: query.q ?? "", sortField: query.sortField, sortDir: query.sortDir };
      })
      .addCase(fetchTeacherStudents.rejected, (state, { payload, error }) => {
        state.studentsStatus = "failed";
        state.studentsError = payload?.message ?? error.message ?? "Could not load students";
      })
      .addCase(fetchHistory.pending, (state) => {
        state.historyStatus = "loading";
        state.historyError = null;
      })
      .addCase(fetchHistory.fulfilled, (state, { payload }) => {
        state.historyStatus = "succeeded";
        state.history = payload.content;
        state.historyPage = { page: payload.page, size: payload.size, totalPages: payload.totalPages, totalElements: payload.totalElements };
      })
      .addCase(fetchHistory.rejected, (state, { payload, error }) => {
        state.historyStatus = "failed";
        state.historyError = payload?.message ?? error.message ?? "Could not load history";
      })
      .addCase(awardPoints.pending, (state) => {
        state.awardStatus = "submitting";
        state.awardError = null;
        state.awardFieldErrors = null;
        state.lastAward = null;
      })
      .addCase(awardPoints.fulfilled, (state, { payload }) => {
        state.awardStatus = "succeeded";
        state.lastAward = payload;
        // keep the student list in sync immediately (the screen also re-fetches for authoritative ranks)
        const row = state.students.find((s) => s.studentId === payload.studentId);
        if (row) row.totalPoints = payload.newTotal;
      })
      .addCase(awardPoints.rejected, (state, { payload, error }) => {
        state.awardStatus = "failed";
        state.awardError = payload?.message ?? error.message ?? "Could not save the transaction";
        state.awardFieldErrors = payload?.fieldErrors ?? null;
      })
      .addCase(logout.pending, () => initialState)
      .addCase(expireSession.fulfilled, () => initialState);
  },
});

export const { clearAwardResult } = teacherSlice.actions;
export default teacherSlice.reducer;

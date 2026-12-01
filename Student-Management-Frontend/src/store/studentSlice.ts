import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { studentApi } from "../services/studentApi";
import { toApiProblem } from "../services/apiClient";
import { expireSession, logout } from "./authSlice";
import type { ApiProblem, Standing, StudentProfile } from "../types/api";

export interface StudentState {
  profile: StudentProfile | null;
  standing: Standing | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: StudentState = { profile: null, standing: null, status: "idle", error: null };

export const fetchStudentProfile = createAsyncThunk<StudentProfile, void, { rejectValue: ApiProblem }>(
  "student/fetchProfile",
  async (_, { rejectWithValue }) => {
    try {
      return await studentApi.profile();
    } catch (e) {
      return rejectWithValue(toApiProblem(e));
    }
  },
);

export const fetchStanding = createAsyncThunk<Standing, void, { rejectValue: ApiProblem }>(
  "student/fetchStanding",
  async (_, { rejectWithValue }) => {
    try {
      return await studentApi.standing();
    } catch (e) {
      return rejectWithValue(toApiProblem(e));
    }
  },
);

const studentSlice = createSlice({
  name: "student",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudentProfile.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchStudentProfile.fulfilled, (state, { payload }) => {
        state.status = "succeeded";
        state.profile = payload;
      })
      .addCase(fetchStudentProfile.rejected, (state, { payload, error }) => {
        state.status = "failed";
        state.error = payload?.message ?? error.message ?? "Could not load your profile";
      })
      .addCase(fetchStanding.fulfilled, (state, { payload }) => {
        state.standing = payload;
        // keep the profile card consistent with the freshest standing
        if (state.profile) {
          state.profile.totalPoints = payload.totalPoints;
          state.profile.rank = payload.rank;
          state.profile.totalStudents = payload.totalStudents;
        }
      })
      .addCase(fetchStanding.rejected, (state, { payload, error }) => {
        state.error = payload?.message ?? error.message ?? "Could not load your rank";
      })
      // never leak one user data to the next login
      .addCase(logout.pending, () => initialState)
      .addCase(expireSession.fulfilled, () => initialState);
  },
});

export default studentSlice.reducer;

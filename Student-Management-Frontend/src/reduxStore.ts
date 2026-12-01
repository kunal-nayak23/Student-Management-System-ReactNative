import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./store/authSlice";
import studentReducer from "./store/studentSlice";
import leaderboardReducer from "./store/leaderboardSlice";
import teacherReducer from "./store/teacherSlice";

/** Centralised Redux store (replaces the starter counter-only store). */
export const store = configureStore({
  reducer: {
    auth: authReducer,
    student: studentReducer,
    leaderboard: leaderboardReducer,
    teacher: teacherReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

/**
 * Redux behaviour tests. They exercise the REAL reducers / store wiring with the same actions the
 * thunks emit. Network calls are not made (no backend here) - the actions are dispatched directly.
 * Run: npm test
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { store } from "../src/reduxStore";
import { login, logout, expireSession, register } from "../src/store/authSlice";
import { fetchLeaderboard, sortLeaderboard } from "../src/store/leaderboardSlice";
import { fetchStudentProfile } from "../src/store/studentSlice";
import { awardPoints, fetchTeacherStudents } from "../src/store/teacherSlice";
import type { AwardPointsResult, LeaderboardEntry } from "../src/types/api";

const board: LeaderboardEntry[] = [
  { rank: 1, studentId: 1, name: "Rahul", totalPoints: 100 },
  { rank: 2, studentId: 2, name: "Kunal", totalPoints: 80 },
  { rank: 3, studentId: 3, name: "Aman", totalPoints: 50 },
];
const query = { page: 0, size: 10, sortField: "totalPoints" as const, sortDir: "desc" as const, q: "" };
const page = { content: board, page: 0, size: 10, totalElements: 3, totalPages: 1, first: true, last: true };

const award: AwardPointsResult = {
  transactionId: 1, studentId: 2, studentName: "Kunal", teacherId: 9, teacherName: "Prof",
  points: 30, reason: "Hackathon", previousTotal: 80, newTotal: 110, newRank: 1, createdAt: "2026-11-15T10:00:00Z",
};

test("login.fulfilled stores token + user; password is never in state", () => {
  store.dispatch(login.fulfilled(
    { token: "jwt", tokenType: "Bearer", expiresInSeconds: 3600, user: { id: 5, name: "Kunal", email: "k@x.com", role: "STUDENT" } },
    "rid", { email: "k@x.com", password: "secret123" }));
  const s = store.getState().auth;
  assert.equal(s.token, "jwt");
  assert.equal(s.user?.role, "STUDENT");
  assert.ok(!JSON.stringify(s).includes("secret123"));
});

test("login.rejected surfaces the backend message", () => {
  store.dispatch(logout.pending("r"));
  store.dispatch(login.rejected(null, "rid", { email: "a@b.c", password: "x" }, { message: "Incorrect email or password", status: 401 }));
  assert.equal(store.getState().auth.error, "Incorrect email or password");
  assert.equal(store.getState().auth.token, null);
});

test("register.rejected keeps field errors (duplicate email / validation)", () => {
  store.dispatch(register.rejected(null, "rid", { name: "", email: "", password: "", confirmPassword: "", role: "STUDENT" },
    { message: "Validation failed", fieldErrors: { email: "Email must be a valid email address" } }));
  assert.equal(store.getState().auth.fieldErrors?.email, "Email must be a valid email address");
});

test("teacher award -> leaderboard reorders: Kunal 80 -> 110 moves above Rahul 100", () => {
  store.dispatch(fetchLeaderboard.fulfilled({ data: page, query }, "rid", undefined));
  assert.deepEqual(store.getState().leaderboard.items.map((i) => i.name), ["Rahul", "Kunal", "Aman"]);

  store.dispatch(awardPoints.fulfilled(award, "rid", { studentId: 2, points: 30, reason: "Hackathon" }));

  const items = store.getState().leaderboard.items;
  assert.deepEqual(items.map((i) => [i.name, i.totalPoints, i.rank]), [["Kunal", 110, 1], ["Rahul", 100, 2], ["Aman", 50, 3]]);
  assert.equal(store.getState().leaderboard.needsRefresh, true);
  assert.equal(store.getState().teacher.lastAward?.newRank, 1);
});

test("award also updates the teacher student list row", () => {
  store.dispatch(fetchTeacherStudents.fulfilled({
    data: { ...page, content: board.map((b) => ({ ...b, userId: b.studentId + 10, email: `${b.name}@x.com`, totalPoints: b.totalPoints })) },
    query }, "rid", undefined));
  store.dispatch(awardPoints.fulfilled({ ...award, studentId: 3, newTotal: 140 }, "rid", { studentId: 3, points: 90, reason: "x" }));
  assert.equal(store.getState().teacher.students.find((s) => s.studentId === 3)?.totalPoints, 140);
});

test("rejected award stores the error and leaves the leaderboard untouched", () => {
  store.dispatch(fetchLeaderboard.fulfilled({ data: page, query }, "rid", undefined));
  store.dispatch(awardPoints.rejected(null, "rid", { studentId: 3, points: -999, reason: "x" },
    { message: "Cannot deduct 999 points: the student only has 50 points", code: "INVALID_POINT_ADJUSTMENT" }));
  assert.match(store.getState().teacher.awardError ?? "", /Cannot deduct/);
  assert.deepEqual(store.getState().leaderboard.items.map((i) => i.totalPoints), [100, 80, 50]);
});

test("ties are ordered by name then id (same policy as the backend)", () => {
  const tied: LeaderboardEntry[] = [
    { rank: 0, studentId: 5, name: "Zed", totalPoints: 50 },
    { rank: 0, studentId: 3, name: "Aman", totalPoints: 50 },
    { rank: 0, studentId: 4, name: "Amit", totalPoints: 50 },
  ];
  assert.deepEqual(sortLeaderboard(tied, "totalPoints", "desc").map((t) => t.name), ["Aman", "Amit", "Zed"]);
});

test("logout wipes every slice (no data leaks to the next user)", () => {
  store.dispatch(fetchStudentProfile.fulfilled(
    { studentId: 2, userId: 5, name: "Kunal", email: "k@x.com", role: "STUDENT", totalPoints: 110, rank: 1, totalStudents: 3, joinedAt: "2026-11-01T00:00:00Z" }, "rid"));
  assert.ok(store.getState().student.profile);
  store.dispatch(logout.pending("r"));
  const s = store.getState();
  assert.equal(s.auth.token, null);
  assert.equal(s.student.profile, null);
  assert.equal(s.leaderboard.items.length, 0);
  assert.equal(s.teacher.students.length, 0);
});

test("expired token (401) logs out and shows a session-expired notice", () => {
  store.dispatch(login.fulfilled(
    { token: "jwt", tokenType: "Bearer", expiresInSeconds: 3600, user: { id: 1, name: "T", email: "t@x.com", role: "TEACHER" } },
    "rid", { email: "t@x.com", password: "p" }));
  store.dispatch(expireSession.fulfilled(true, "rid", "TOKEN_EXPIRED"));
  assert.equal(store.getState().auth.token, null);
  assert.match(store.getState().auth.notice ?? "", /expired/i);
});

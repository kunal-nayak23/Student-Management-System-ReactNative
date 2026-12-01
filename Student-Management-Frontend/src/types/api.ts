export type Role = "STUDENT" | "TEACHER";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface LoginResponse {
  token: string;
  tokenType: string;
  expiresInSeconds: number;
  user: AuthUser;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: Role;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface StudentProfile {
  studentId: number;
  userId: number;
  name: string;
  email: string;
  role: Role;
  totalPoints: number;
  rank: number;
  totalStudents: number;
  joinedAt: string;
}

export interface Standing {
  studentId: number;
  name: string;
  totalPoints: number;
  rank: number;
  totalStudents: number;
}

export interface LeaderboardEntry {
  rank: number;
  studentId: number;
  name: string;
  totalPoints: number;
}

export interface TeacherStudentEntry extends LeaderboardEntry {
  userId: number;
  email: string;
}

export interface AwardPointsPayload {
  studentId: number;
  points: number; // positive = award, negative = deduction
  reason: string;
}

export interface AwardPointsResult {
  transactionId: number;
  studentId: number;
  studentName: string;
  teacherId: number;
  teacherName: string;
  points: number;
  reason: string;
  previousTotal: number;
  newTotal: number;
  newRank: number;
  createdAt: string;
}

export interface PointTransaction {
  id: number;
  studentId: number;
  studentName: string;
  teacherId: number;
  teacherName: string;
  points: number;
  reason: string;
  balanceAfter: number;
  createdAt: string;
}

export type SortField = "totalPoints" | "name";
export type SortDir = "asc" | "desc";

/** Normalised error stored in Redux (never a raw AxiosError, which is not serialisable). */
export interface ApiProblem {
  message: string;
  code?: string;
  status?: number;
  fieldErrors?: Record<string, string>;
}

/** Client-side validation mirroring the backend rules (the backend remains the authority). */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type FieldErrors = Record<string, string>;

export function validateLogin(email: string, password: string): FieldErrors {
  const e: FieldErrors = {};
  if (!email.trim()) e.email = "Email is required";
  else if (!EMAIL_RE.test(email.trim())) e.email = "Enter a valid email address";
  if (!password) e.password = "Password is required";
  return e;
}

export function validateRegistration(v: {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: string | null;
}): FieldErrors {
  const e: FieldErrors = {};
  if (v.name.trim().length < 2) e.name = "Full name must be at least 2 characters";
  if (!v.email.trim()) e.email = "Email is required";
  else if (!EMAIL_RE.test(v.email.trim())) e.email = "Enter a valid email address";
  if (v.password.length < 8) e.password = "Password must be at least 8 characters";
  else if (!/[A-Za-z]/.test(v.password) || !/\d/.test(v.password))
    e.password = "Password must contain a letter and a digit";
  if (!v.confirmPassword) e.confirmPassword = "Please confirm your password";
  else if (v.password !== v.confirmPassword) e.confirmPassword = "Passwords do not match";
  if (!v.role) e.role = "Choose Student or Teacher";
  return e;
}

export function validateAward(v: { studentId: number | null; amount: string; reason: string }): FieldErrors {
  const e: FieldErrors = {};
  if (v.studentId == null) e.studentId = "Select a student";
  const n = Number(v.amount);
  if (!v.amount.trim()) e.amount = "Enter the number of points";
  else if (!Number.isInteger(n) || n <= 0) e.amount = "Enter a whole number greater than 0";
  else if (n > 100000) e.amount = "Maximum is 100000 points per transaction";
  if (v.reason.trim().length < 3) e.reason = "Reason must be at least 3 characters";
  return e;
}

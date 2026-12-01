// Creates demo data THROUGH THE REAL API (nothing is inserted directly into the database).
// Needs Node 18+ and the backend running.   Usage:  node scripts/seed-demo.mjs [baseUrl]
const BASE = process.argv[2] ?? "http://localhost:9095/ums";
const PASSWORD = "Passw0rd123";

async function call(method, path, body, token) {
  const res = await fetch(BASE + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, data: text ? JSON.parse(text) : null };
}

async function register(name, email, role) {
  const r = await call("POST", "/api/v1/auth/register", { name, email, password: PASSWORD, confirmPassword: PASSWORD, role });
  console.log(`register ${email}: HTTP ${r.status}${r.status === 409 ? " (already exists)" : ""}`);
}

await register("Prof Sharma", "teacher@example.com", "TEACHER");
for (const [n, e] of [["Rahul", "rahul@example.com"], ["Kunal", "kunal@example.com"], ["Aman", "aman@example.com"]])
  await register(n, e, "STUDENT");

const login = await call("POST", "/api/v1/auth/login", { email: "teacher@example.com", password: PASSWORD });
if (login.status !== 200) throw new Error("Teacher login failed: " + JSON.stringify(login));
const token = login.data.token;

const list = await call("GET", "/api/v1/teacher/students?size=50&sort=name,asc", null, token);
const byName = Object.fromEntries(list.data.content.map((s) => [s.name, s]));
for (const [name, target] of [["Rahul", 100], ["Kunal", 80], ["Aman", 50]]) {
  const s = byName[name];
  if (!s) continue;
  const missing = target - s.totalPoints;
  if (missing > 0) {
    const r = await call("POST", "/api/v1/teacher/points", { studentId: s.studentId, points: missing, reason: "Initial demo points" }, token);
    console.log(`award ${name} +${missing}: HTTP ${r.status}`);
  }
}
console.log(`\nDone. Log in as teacher@example.com / ${PASSWORD} (teacher) or kunal@example.com / ${PASSWORD} (student).`);

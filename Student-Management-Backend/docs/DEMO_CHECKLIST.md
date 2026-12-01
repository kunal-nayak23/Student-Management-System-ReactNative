# Live demonstration checklist

Before the demo
- [ ] PostgreSQL running, `userdb` exists
- [ ] Backend started, `http://localhost:9095/ums/api/v1/health` returns UP
- [ ] `node scripts/seed-demo.mjs` run once (optional: creates teacher + Rahul/Kunal/Aman with 100/80/50 points)
- [ ] Phone/emulator opens the app and the Welcome screen shows the right "Server:" URL
- [ ] Two devices or two logins ready (student + teacher)

Script (about 8 minutes)
1. Welcome screen, toggle dark/light.
2. Register a new STUDENT (show role selector + validation: wrong email, short password, mismatch).
3. Try registering the same email again: shows the duplicate-email error (409).
4. Log in with a wrong password: error banner (401). Log in correctly: student dashboard (points, rank, top 5).
5. Open Leaderboard: sort chips, pagination.
6. Postman or curl: call `/api/v1/teacher/students` with the student token: **403**. Without a token: **401**.
7. Log out. Log in as the TEACHER: dashboard, student list, search.
8. Award points to Kunal (+30, reason "Hackathon"): success banner shows new total and rank.
9. Show the database: `SELECT ... FROM student_profiles` and `point_transactions` (same transaction, balance_after matches).
10. Leaderboard reordered (Kunal 110 first). History tab shows the transaction.
11. Try to deduct more points than the student has: error 400, nothing saved.
12. Log in as the student again: leaderboard shows new order and rank.
13. Close the app completely and reopen: session restored (SecureStore + `/auth/me`).
14. Explain: Controller > Service > Repository > PostgreSQL; Screens > Redux > API services > Spring Boot.

Questions to be ready for
- Why BCrypt? Why JWT is stateless? Where is the role checked? (`SecurityConfig`, backend, not only frontend)
- How are ties ranked? (points DESC, name ASC, id ASC; `ROW_NUMBER()`)
- Why is the points update transactional with a row lock? (no lost updates, total and history cannot disagree)

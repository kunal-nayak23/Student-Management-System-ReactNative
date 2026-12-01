# API documentation

Base URL (context path included): `http://localhost:9095/ums`
All bodies are JSON. Protected routes need `Authorization: Bearer <token>`.

| Method | Path | Role | Success |
|---|---|---|---|
| GET | /api/v1/health | public | 200 |
| POST | /api/v1/auth/register | public | 201 |
| POST | /api/v1/auth/login | public | 200 |
| GET | /api/v1/auth/me | any logged-in | 200 |
| GET | /api/v1/students/me | STUDENT | 200 |
| GET | /api/v1/leaderboard?page&size&sort&q | STUDENT, TEACHER | 200 |
| GET | /api/v1/leaderboard/me | STUDENT | 200 |
| GET | /api/v1/teacher/students?page&size&sort&q | TEACHER | 200 |
| POST | /api/v1/teacher/points | TEACHER | 201 |
| GET | /api/v1/teacher/points/history?page&size&studentId | TEACHER | 200 |

## Pagination and sorting
`page` starts at 0. `size` is 1-50 (default 10). `sort=field,direction` where field is `totalPoints` or `name`
(default `totalPoints,desc`). A unique tie-breaker is always appended, so pages never overlap.

## Ranking policy
`total points DESC`, then `name ASC`, then `student id ASC`. Every student has a unique rank 1..N.
Rank is computed in SQL with `ROW_NUMBER()`, so it stays correct even when the list is sorted by name.

## Register
`POST /api/v1/auth/register`
```json
{ "name": "Kunal Nayak", "email": "kunal@example.com", "password": "Passw0rd123",
  "confirmPassword": "Passw0rd123", "role": "STUDENT" }
```
201:
```json
{ "id": 3, "name": "Kunal Nayak", "email": "kunal@example.com", "role": "STUDENT" }
```
Errors: 400 validation (see below), 409 `EMAIL_ALREADY_REGISTERED`.

## Login
`POST /api/v1/auth/login` `{ "email": "kunal@example.com", "password": "Passw0rd123" }`
200:
```json
{ "token": "eyJhbGciOi...", "tokenType": "Bearer", "expiresInSeconds": 3600,
  "user": { "id": 3, "name": "Kunal Nayak", "email": "kunal@example.com", "role": "STUDENT" } }
```
The password and the hash are never returned. Wrong credentials: 401 `INVALID_CREDENTIALS`.

## Student profile  `GET /api/v1/students/me`
```json
{ "studentId": 2, "userId": 3, "name": "Kunal Nayak", "email": "kunal@example.com", "role": "STUDENT",
  "totalPoints": 110, "rank": 1, "totalStudents": 3, "joinedAt": "2026-11-15T09:30:00Z" }
```

## Leaderboard  `GET /api/v1/leaderboard?page=0&size=10&sort=totalPoints,desc`
```json
{ "content": [ { "rank": 1, "studentId": 2, "name": "Kunal Nayak", "totalPoints": 110 },
               { "rank": 2, "studentId": 1, "name": "Rahul", "totalPoints": 100 } ],
  "page": 0, "size": 10, "totalElements": 3, "totalPages": 1, "first": true, "last": true }
```

## My standing  `GET /api/v1/leaderboard/me`
```json
{ "studentId": 2, "name": "Kunal Nayak", "totalPoints": 110, "rank": 1, "totalStudents": 3 }
```

## Teacher: students  `GET /api/v1/teacher/students?q=ku&sort=name,asc`
Same page shape; each row also has `userId` and `email`.

## Teacher: award / adjust points  `POST /api/v1/teacher/points`
Positive `points` awards, negative `points` deducts. Range -100000..100000, never 0. A deduction that would make
the balance negative is rejected.
```json
{ "studentId": 2, "points": 30, "reason": "Won the hackathon" }
```
201:
```json
{ "transactionId": 7, "studentId": 2, "studentName": "Kunal Nayak", "teacherId": 1, "teacherName": "Prof Sharma",
  "points": 30, "reason": "Won the hackathon", "previousTotal": 80, "newTotal": 110, "newRank": 1,
  "createdAt": "2026-11-15T10:02:11Z" }
```

## Teacher: history  `GET /api/v1/teacher/points/history?page=0&size=10&studentId=2`
Newest first. Row: `id, studentId, studentName, teacherId, teacherName, points, reason, balanceAfter, createdAt`.

## Error format (every error, including 401 and 403)
```json
{ "timestamp": "2026-11-15T10:05:00Z", "status": 400, "error": "Bad Request", "code": "VALIDATION_FAILED",
  "message": "Validation failed", "path": "/ums/api/v1/auth/register",
  "fieldErrors": { "email": "Email must be a valid email address" } }
```
| Status | Codes |
|---|---|
| 400 | VALIDATION_FAILED, PASSWORD_MISMATCH, MALFORMED_REQUEST, INVALID_POINTS, INVALID_POINT_ADJUSTMENT, INVALID_SORT, INVALID_PAGE, INVALID_PAGE_SIZE |
| 401 | UNAUTHORIZED, INVALID_CREDENTIALS, TOKEN_EXPIRED, TOKEN_INVALID |
| 403 | ACCESS_DENIED (for example a STUDENT calling /teacher/**) |
| 404 | STUDENT_NOT_FOUND, STUDENT_PROFILE_NOT_FOUND, NOT_FOUND |
| 409 | EMAIL_ALREADY_REGISTERED, DATA_CONFLICT |

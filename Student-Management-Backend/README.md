# Student Management System: Backend

Spring Boot 3.3 / Java 21 / Spring Security + JWT / Spring Data JPA / Flyway / PostgreSQL.

```
Controller (interfaces) -> Service (services) -> Repository (domain) -> PostgreSQL
```

## Run it
1. Install Java 21 and PostgreSQL, create the database: `psql -U postgres -c "CREATE DATABASE userdb;"` (see `docs/POSTGRES_SETUP.md`).
2. `cp .env.example .env` and set `DB_PASSWORD` and a `JWT_SECRET` (32+ characters). `.env` is git-ignored.
3. Start (from this folder, the one containing `pom.xml`):
   ```bash
   ./mvnw spring-boot:run          # macOS / Linux
   mvnw.cmd spring-boot:run        # Windows
   ```
4. Check: open `http://localhost:9095/ums/api/v1/health` (expects `{"status":"UP"}`).
5. Optional demo data (goes through the real API): `node scripts/seed-demo.mjs`.

Full URL pattern: `http://localhost:9095/ums` + `/api/v1/...` (port 9095 and context path `/ums` are kept from the starter).
In VS Code install "Extension Pack for Java" and "Spring Boot Extension Pack", open this folder and run `FullstackApplication`
(the `.env` file is read from the working directory, which must be this folder).

Tests: `./mvnw test` runs unit tests (no database needed).
End-to-end test against your real database: `RUN_DB_TESTS=true DB_PASSWORD=... JWT_SECRET=... ./mvnw test`.

## What changed from the starter
| Starter | Now |
|---|---|
| Spring Boot 4.1.1, `starter-webmvc`, `-webmvc-test`, `-data-jpa-test` | Spring Boot 3.3.5, `starter-web`, single `starter-test`, plus security, validation, Flyway, jjwt |
| `user_info` table, string UUID, `userType` user/admin | `users`, `student_profiles`, `point_transactions` (BIGINT ids, role STUDENT/TEACHER) |
| Plaintext password comparison | BCrypt |
| Role hardcoded to `"user"` at registration | Role chosen at registration (STUDENT or TEACHER) |
| Login returned the whole `UserInfo` entity (with password) | `LoginResponse` DTO: token + id, name, email, role only |
| `POST /users/admin/{id}` (public, ID passed where an email was expected) | Removed. There is no way to change roles through the API |
| No security | JWT filter, 401 / 403 JSON responses, role rules in `SecurityConfig` |
| DB password `root` in `application.properties` | Environment variables / `.env` |
| `ddl-auto=validate` with no migrations | Flyway `V1__...sql` creates the schema, Hibernate validates it |
| Lombok | Plain Java records and classes (fewer moving parts); Lombok was removed |

Old URLs `/ums/users/...` no longer exist. The new API is under `/ums/api/v1/...` (see `docs/API.md`).

## Security model
- Public: `GET /health`, `POST /auth/register`, `POST /auth/login`.
- `/teacher/**` requires role TEACHER; `/students/**` and `/leaderboard/me` require STUDENT; `/leaderboard` allows both.
- Roles are read from the database on every request, so the JWT cannot carry a stale or forged role.
- Missing, expired or invalid token: 401 (`UNAUTHORIZED`, `TOKEN_EXPIRED`, `TOKEN_INVALID`). Wrong role: 403.
- CORS: `CORS_ALLOWED_ORIGINS` (default `*`). Only browsers (Expo web) need it, native apps ignore CORS.

## Ranking policy
`total_points DESC, name ASC, student id ASC` -> unique ranks 1..N, computed with SQL `ROW_NUMBER()`.

## Points transaction
`PointService.award` runs in one database transaction: it locks the student row (`SELECT ... FOR UPDATE`), checks the balance
cannot go negative, updates `total_points`, inserts the `point_transactions` row and reads the new rank.

If the app fails on startup with a schema-validation message, run once with `JPA_DDL_AUTO=none` and see `docs/TROUBLESHOOTING.md`.

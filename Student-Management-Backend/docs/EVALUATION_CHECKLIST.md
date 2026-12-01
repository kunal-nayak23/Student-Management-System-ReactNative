# Evaluation checklist (50 marks)

Legend: **TESTED** = actually executed in the build environment. **WRITTEN** = implemented but not executed there
(the build sandbox could not download Maven dependencies, so the Spring backend was never compiled or booted there).
**NOT DONE** = not implemented.

## 1. Authentication and RBAC (10)
| Item | Status | Evidence |
|---|---|---|
| Registration with name, email, password, confirm, role | WRITTEN | `AuthService`, `RegistrationRequest`; UI form validated by TypeScript + bundling |
| BCrypt hashing | WRITTEN | `SecurityConfig.passwordEncoder` |
| Duplicate email -> 409 | WRITTEN + DB part TESTED | DB unique constraint rejected duplicate (psql) |
| Login returns JWT + safe user DTO | WRITTEN | `LoginResponse` has no password field |
| JWT filter, 401 invalid/expired, 403 wrong role | WRITTEN | `JwtAuthenticationFilter`, entry point, access-denied handler, `JwtServiceTest` (not run) |
| Old `/users/admin/{id}` removed | TESTED | file no longer exists; no promotion endpoint |
| SecureStore session + restore + logout | WRITTEN; state logic TESTED | reducer tests (logout wipes all slices, 401 expiry) |

## 2. Redux and state architecture (10)
| Item | Status | Evidence |
|---|---|---|
| authSlice, studentSlice, leaderboardSlice (+teacherSlice) | TESTED (reducers) | `npm test` 9/9 |
| Central store, typed hooks | TESTED | `tsc` clean |
| Context: AuthProvider facade, ThemeContext | TESTED (types/bundle) | not exercised on a device |
| No conflicting auth state | TESTED | single source in Redux; Context only reads it |
| Theme persisted | WRITTEN | needs device check |

## 3. Rank list and point mechanics (10)
| Item | Status | Evidence |
|---|---|---|
| Rahul 100 / Kunal 80 / Aman 50 + 30 -> Kunal 110 first | TESTED | psql on PostgreSQL 16, and Redux reducer test |
| Deterministic ties | TESTED | psql (Aman, Amit, Zed) and reducer test |
| No negative balances | TESTED (DB constraint) / WRITTEN (service) | CHECK constraint rejected -1 |
| Award + history in one transaction with row lock | WRITTEN | `PointService`, `findByIdForUpdate`; SQL equivalent TESTED |
| Server-side pagination, sort whitelist, max size | WRITTEN | `PageRequestFactory` + unit test (not run) |

## 4. Backend architecture and SQL (10)
| Item | Status | Evidence |
|---|---|---|
| Controller > Service > Repository > PostgreSQL | WRITTEN | packages `interfaces`, `services`, `domain` |
| Normalised tables, PK/FK/unique/checks/indexes | TESTED | Flyway SQL applied to PostgreSQL 16; 7 constraint violations rejected |
| Flyway + Hibernate validate | WRITTEN | not booted; fallback `JPA_DDL_AUTO=none` |
| Spring Boot 3.3.5, Java 21, Boot 4 starters replaced | WRITTEN | `pom.xml`; Maven could not resolve dependencies in the sandbox |
| Validation + `@RestControllerAdvice` | WRITTEN | `GlobalExceptionHandler` |
| Java syntax | TESTED | `javac` parsed all files with no syntax errors (symbol resolution needs the Maven jars) |

## 5. API design and live demonstration (10)
| Item | Status | Evidence |
|---|---|---|
| All listed endpoints | WRITTEN | `docs/API.md` |
| Postman collection, seed script | WRITTEN | `docs/*.json`, `scripts/seed-demo.mjs` (syntax-checked only) |
| Android bundle builds | TESTED | `expo export --platform android` succeeded |
| End-to-end on emulator/phone | NOT DONE here | you must run it: see DEMO_CHECKLIST.md |
| End-to-end API test | WRITTEN | `ApiFlowIntegrationTest` (run with `RUN_DB_TESTS=true`) |

## NOT DONE
- Refresh tokens, rate limiting, email verification (not requested).
- Student-facing view of their own transaction history (teacher history only).

# Troubleshooting

| Symptom | Cause / fix |
|---|---|
| App shows "Cannot reach the server at ..." | Backend not running, wrong URL, or firewall. Open `<API_BASE_URL>/api/v1/health` in the phone browser. |
| Works in emulator, fails on a real phone | The phone cannot use `10.0.2.2` or `localhost`. Use your computer LAN IP in `.env`, same Wi-Fi, then restart Expo with `npx expo start -c`. |
| Changed `.env` but nothing changes | Expo reads `EXPO_PUBLIC_*` at bundle time: restart with `npx expo start -c`. |
| Mac firewall blocks the phone | System Settings > Network > Firewall: allow Java. Windows: allow port 9095 in Defender Firewall. |
| Backend: `Could not resolve placeholder 'DB_PASSWORD'` | You have no `.env` (or env vars). Copy `.env.example` to `.env` in the folder containing `pom.xml` and run from that folder. |
| Backend: `JWT_SECRET must be at least 32 characters` | Use a longer secret, for example `openssl rand -base64 48`. |
| Backend: `password authentication failed` / `database "userdb" does not exist` | Fix `DB_USERNAME` / `DB_PASSWORD` in `.env`, or create the database (see POSTGRES_SETUP.md). |
| Backend: `Schema-validation: wrong column type ...` | Run `JPA_DDL_AUTO=none` once to start anyway, and tell me the exact message. Flyway's SQL has been verified on PostgreSQL 16. |
| Backend: `Port 9095 was already in use` | Stop the other process or set `SERVER_PORT=9096` and update the frontend URL. |
| Login says "Incorrect email or password" for a new user | Check you registered first. Emails are case-insensitive. |
| 404 on every call | Missing context path. URL must contain `/ums/api/v1/...` (the base URL already ends with `/ums`). |
| 401 TOKEN_EXPIRED right after login | Phone and computer clocks far apart. Sync the clock. |
| 403 on teacher screens | The account was registered as STUDENT. Register a TEACHER account. |
| Expo Go cannot connect to Metro | Phone and computer must be on the same network, or use `npx expo start --tunnel`. |

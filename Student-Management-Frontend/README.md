# Student Management System: Frontend

React Native + Expo SDK 57 + Expo Router + TypeScript + Redux Toolkit + Context API + Axios + Expo SecureStore.

```
Screens (src/app) -> Redux (src/store) -> API services (src/services) -> Spring Boot
```
Read `AGENTS.md`: Expo APIs must follow https://docs.expo.dev/versions/v57.0.0/ (this project does).

## Run it
```bash
npm install
cp .env.example .env     # then set EXPO_PUBLIC_API_BASE_URL (see below)
npx expo start -c        # press "a" for an Android emulator, or scan the QR code with Expo Go
```
Scripts: `npm run typecheck`, `npm test` (Redux behaviour tests), `npm run android`.
Node 22.13 or newer is required by SDK 57.

## API URL (the most common problem)
`EXPO_PUBLIC_API_BASE_URL` must include the backend context path `/ums`; the code adds `/api/v1/...` itself.

| Where the app runs | Value |
|---|---|
| Android emulator | `http://10.0.2.2:9095/ums` (10.0.2.2 is the emulator's name for your computer) |
| Physical Android phone | `http://<your-computer-LAN-IP>:9095/ums` e.g. `http://192.168.1.50:9095/ums` |
| iOS simulator / web | `http://localhost:9095/ums` |

On a physical phone, `localhost` means the phone itself, not your computer.
Find your IP: macOS `ipconfig getifaddr en0`; Windows `ipconfig` (IPv4 Address). Phone and computer must be on the same Wi-Fi,
and the computer firewall must allow port 9095. Test first by opening `http://<ip>:9095/ums/api/v1/health` in the phone browser.
After editing `.env`, restart with `npx expo start -c`. The Welcome screen prints the URL in use ("Server: ...").
If no variable is set, the default is `10.0.2.2` on Android and `localhost` elsewhere.
The backend allows plain `http` because it is for local development (Expo Go allows it).

## Android emulator
Install Android Studio, create a virtual device (Device Manager), start it, run `npx expo start`, press `a`.

## Physical device
Install **Expo Go**, set the LAN IP in `.env`, run `npx expo start -c`, scan the QR code. If the QR connection fails, try `npx expo start --tunnel`.

## Structure
- `src/app/(auth)`: Welcome, Login, Register (with role selector)
- `src/app/(student)`: Dashboard, Leaderboard, My Points, Profile
- `src/app/(teacher)`: Dashboard, Students, Award/adjust points, History
- `src/store`: `authSlice`, `studentSlice`, `leaderboardSlice`, `teacherSlice`; `src/reduxStore.ts`
- `src/context`: `AuthProvider` (facade over the auth slice), `ThemeContext` (light/dark, persisted)
- `src/services`: one Axios instance (`apiClient.ts`, adds the JWT and handles 401) and per-feature API modules
- `src/services/secureStorage.ts`: JWT + user + theme in Expo SecureStore (never a password)

## What changed from the starter
- Removed the counter demo. Added real Redux slices and `reduxStore.ts` with typed hooks.
- `AuthProvider` moved to `src/context` (files inside `src/app` become routes). Redux holds the state, so Context and Redux cannot disagree.
- Fixed `register()` argument-order bug: it now takes ONE object `{ name, email, password, confirmPassword, role }`.
- `isAdmin` / `userType === "admin"` replaced by role STUDENT / TEACHER with `Stack.Protected` route groups.
- Logout now really clears SecureStore (the starter only flipped a flag). Expired or invalid tokens log the user out with a message.
- One centralised Axios client; API URL from environment, no hardcoded `localhost`.
- Dependency note: `react-native` moved from 0.86.0 to 0.86.2 (same Expo SDK 57; `expo-doctor` reports a Hermes regression in 0.86.0). `react-native-safe-area-context` and `react-native-screens` are now declared explicitly at the versions Expo expects.

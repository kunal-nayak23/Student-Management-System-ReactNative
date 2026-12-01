import { Platform } from "react-native";

/**
 * Backend base URL INCLUDING the Spring context path (/ums). Endpoints in src/services
 * start with /api/v1/..., so the final URL is e.g.  http://10.0.2.2:9095/ums/api/v1/auth/login
 *
 * Set EXPO_PUBLIC_API_BASE_URL in a ".env" file (see .env.example):
 *   Android emulator  -> http://10.0.2.2:9095/ums      (10.0.2.2 = your computer)
 *   Physical device   -> http://<YOUR-PC-LAN-IP>:9095/ums
 *   iOS sim / web     -> http://localhost:9095/ums
 */
const fromEnv = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();

const defaultUrl =
  Platform.OS === "android" ? "http://10.0.2.2:9095/ums" : "http://localhost:9095/ums";

export const API_BASE_URL = (fromEnv && fromEnv.length > 0 ? fromEnv : defaultUrl).replace(/\/+$/, "");

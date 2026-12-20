/**
 * Company Wi-Fi sign-in (rowanheatingandair.com/wifi).
 *
 * The Starlink router's Wi-Fi network sends new devices to this page (its
 * "Landing Page" setting) and keeps them in a sandbox that can only reach this
 * website. Only Rowan staff may sign in:
 *   employee: 90 days, admin: 1 year. Customers are turned away.
 *
 * Releasing the device from the sandbox after sign-in depends on how Starlink
 * lets a landing page do that, which isn't documented yet. `releaseDevice` is
 * the one place to connect it; until then (WIFI_RELEASE_MODE unset or "none")
 * sign-ins are recorded and shown to admins, and the network should be left
 * without sandboxing.
 */
import type { Role } from "@prisma/client";

export const WIFI_LEVELS = {
  employee: { label: "Employee", days: 90 },
  admin: { label: "Admin", days: 365 },
} as const;

export type WifiLevel = keyof typeof WIFI_LEVELS;

/** Which Wi-Fi level a portal role gets, or null if it may not use the Wi-Fi. */
export function wifiLevelForRole(role: Role): WifiLevel | null {
  if (role === "ADMIN") return "admin";
  if (role === "EMPLOYEE") return "employee";
  return null;
}

export function wifiExpiry(level: WifiLevel, from: Date = new Date()): Date {
  return new Date(from.getTime() + WIFI_LEVELS[level].days * 86_400_000);
}

/**
 * The query parameters the router added to the landing page URL (device MAC,
 * IP, return URL...), kept small and as plain strings so they can be stored
 * and passed back to the router.
 */
export function wifiContext(params: Record<string, string | string[] | undefined>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(params)) {
    if (Object.keys(out).length >= 20) break;
    if (!/^[A-Za-z0-9_.-]{1,40}$/.test(k)) continue;
    const val = Array.isArray(v) ? v[0] : v;
    if (typeof val !== "string") continue;
    out[k] = val.slice(0, 300);
  }
  return out;
}

export function parseWifiContext(raw: unknown): Record<string, string> {
  if (typeof raw !== "string" || raw.length > 10_000) return {};
  try {
    const obj = JSON.parse(raw);
    return obj && typeof obj === "object" && !Array.isArray(obj) ? wifiContext(obj) : {};
  } catch {
    return {};
  }
}

/**
 * Let the device onto the internet for `seconds`. Returns whether it was
 * released. Not connected to the router yet (see the note at the top).
 */
export async function releaseDevice(
  _context: Record<string, string>,
  _seconds: number,
): Promise<boolean> {
  const mode = process.env.WIFI_RELEASE_MODE || "none";
  if (mode === "none") return false;
  console.warn(`[wifi] Unknown WIFI_RELEASE_MODE "${mode}"; device not released.`);
  return false;
}

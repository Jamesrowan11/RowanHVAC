"use server";

import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { clientIpFromHeaders, rateLimit } from "@/lib/rateLimit";
import {
  WIFI_LEVELS,
  parseWifiContext,
  releaseDevice,
  wifiExpiry,
  wifiLevelForRole,
} from "@/lib/wifi";

export type WifiState = {
  error?: string;
  done?: { name: string; level: string; until: string; released: boolean };
};

export async function wifiSignIn(_prev: WifiState, formData: FormData): Promise<WifiState> {
  const h = await headers();
  const ip = clientIpFromHeaders(h);
  if (!rateLimit(`wifi:${ip}`, 10, 10 * 60_000).ok) {
    return { error: "Too many tries. Wait a few minutes and try again." };
  }
  const email = String(formData.get("email") ?? "").toLowerCase().trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };

  const user = await prisma.user.findUnique({ where: { email } });
  const ok = !!user && user.active && (await verifyPassword(password, user.passwordHash));
  if (!user || !ok) return { error: "That email and password don't match a Rowan account." };

  const level = wifiLevelForRole(user.role);
  if (!level) {
    return { error: "This Wi-Fi is for Rowan Heating & Air staff only." };
  }

  const context = parseWifiContext(formData.get("ctx"));
  const expiresAt = wifiExpiry(level);
  const released = await releaseDevice(context, WIFI_LEVELS[level].days * 86_400);
  await prisma.wifiSession.create({
    data: {
      userId: user.id,
      level,
      context: JSON.stringify(context),
      ip,
      userAgent: (h.get("user-agent") ?? "").slice(0, 400) || null,
      released,
      expiresAt,
    },
  });

  return {
    done: {
      name: user.name,
      level: WIFI_LEVELS[level].label,
      until: expiresAt.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
      released,
    },
  };
}

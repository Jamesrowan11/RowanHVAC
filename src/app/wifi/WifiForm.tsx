"use client";

import { useActionState } from "react";
import { wifiSignIn, type WifiState } from "./actions";

const initial: WifiState = {};

export function WifiForm({ ctx }: { ctx: string }) {
  const [state, action, pending] = useActionState(wifiSignIn, initial);

  if (state.done) {
    return (
      <div className="space-y-3 text-center">
        <p className="text-2xl" aria-hidden>✓</p>
        <h2 className="text-lg font-semibold text-navy-900">You&apos;re connected, {state.done.name.split(" ")[0]}</h2>
        <p className="text-sm text-navy-500">
          {state.done.level} access until {state.done.until}. You can close this page.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="ctx" value={ctx} />
      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {state.error}
        </p>
      )}
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" className="input" autoComplete="email" required />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input id="password" name="password" type="password" className="input" autoComplete="current-password" required />
      </div>
      <button type="submit" className="btn-primary w-full" disabled={pending}>
        {pending ? "Connecting…" : "Connect to Wi-Fi"}
      </button>
      <p className="text-center text-sm">
        <a href="/forgot-password" className="text-navy-500 hover:text-accent">Forgot your password?</a>
      </p>
    </form>
  );
}

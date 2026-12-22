"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

const input =
  "w-full rounded-xl border border-kelor-200 bg-white/80 px-4 py-3 text-base outline-none focus:border-kelor-700 focus:ring-2 focus:ring-kelor-200";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="space-y-4 glass p-5">
      <div>
        <label htmlFor="kode" className="mb-1 block text-sm font-semibold text-neutral-700">
          ID Pengguna
        </label>
        <input
          id="kode"
          name="kode"
          placeholder="CR-0001"
          autoCapitalize="characters"
          autoComplete="username"
          className={input}
          required
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1 block text-sm font-semibold text-neutral-700">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          className={input}
          required
        />
      </div>
      <div>
        <label htmlFor="pin" className="mb-1 block text-sm font-semibold text-neutral-700">
          PIN (6 angka)
        </label>
        <input
          id="pin"
          name="pin"
          type="password"
          inputMode="numeric"
          pattern="\d{6}"
          maxLength={6}
          autoComplete="one-time-code"
          className={input}
          required
        />
      </div>
      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="btn-lime w-full px-4 py-4 text-lg disabled:opacity-60"
      >
        {pending ? "Memeriksa..." : "Masuk"}
      </button>
    </form>
  );
}

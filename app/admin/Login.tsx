"use client";

import { useActionState } from "react";
import { signIn } from "./actions";

export function Login() {
  const [error, action, pending] = useActionState(signIn, null);
  return (
    <main className="grid min-h-svh place-items-center px-5">
      <form action={action} className="w-full max-w-sm rounded-t-[999px] rounded-b-[14px] bg-forest px-10 pb-10 pt-28 text-center text-paper">
        <h1 className="display text-5xl">
          Admin <em>only.</em>
        </h1>
        <label className="mt-8 block">
          <span className="sr-only">Password</span>
          <input
            type="password"
            name="password"
            required
            autoFocus
            autoComplete="current-password"
            placeholder="Password"
            className="h-12 w-full rounded-full bg-paper px-5 text-base text-ink outline-none"
          />
        </label>
        <button disabled={pending} className="capsule mt-4 w-full justify-center disabled:opacity-50">
          {pending ? "Checking…" : "Sign in"}
        </button>
        <p role="alert" className="mt-4 min-h-6 text-sm text-paper/70">
          {error}
        </p>
      </form>
    </main>
  );
}

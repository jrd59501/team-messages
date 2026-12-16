"use client";

import { useActionState } from "react";
import Link from "next/link";
import { logIn } from "@/app/actions/auth";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(logIn, null);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm">
        Email
        <input name="email" type="email" required autoComplete="email" className="rounded border px-3 py-2" />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Password
        <input name="password" type="password" required autoComplete="current-password" className="rounded border px-3 py-2" />
      </label>

      {state?.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}

      <button disabled={pending} className="rounded bg-black px-3 py-2 text-white disabled:opacity-50">
        {pending ? "Logging in..." : "Log in"}
      </button>
      <p className="text-sm">
        No account? <Link href="/signup" className="underline">Sign up</Link>
      </p>
    </form>
  );
}

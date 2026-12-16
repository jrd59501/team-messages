"use client";

import { useActionState } from "react";
import Link from "next/link";
import { logIn } from "@/app/actions/auth";

const inputClass =
  "rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-neutral-100 outline-none focus:border-neutral-500";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(logIn, null);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-sm text-neutral-400">
        Email
        <input name="email" type="email" required autoComplete="email" className={inputClass} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm text-neutral-400">
        Password
        <input name="password" type="password" required autoComplete="current-password" className={inputClass} />
      </label>

      {state?.error && <p role="alert" className="text-sm text-red-400">{state.error}</p>}

      <button
        disabled={pending}
        className="mt-2 rounded-md bg-white px-4 py-2 text-sm font-medium text-neutral-950 hover:bg-neutral-200 disabled:opacity-40"
      >
        {pending ? "Logging in..." : "Log in"}
      </button>
      <p className="text-sm text-neutral-400">
        No account? <Link href="/signup" className="text-neutral-100 underline underline-offset-4">Sign up</Link>
      </p>
    </form>
  );
}

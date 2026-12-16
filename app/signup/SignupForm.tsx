"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signUp } from "@/app/actions/auth";

export default function SignupForm() {
  const [state, formAction, pending] = useActionState(signUp, null);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm">
        Name
        <input name="name" required autoComplete="name" className="rounded border px-3 py-2" />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Email
        <input name="email" type="email" required autoComplete="email" className="rounded border px-3 py-2" />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Password
        <input name="password" type="password" required minLength={8} autoComplete="new-password" className="rounded border px-3 py-2" />
      </label>

      {state?.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}

      <button disabled={pending} className="rounded bg-black px-3 py-2 text-white disabled:opacity-50">
        {pending ? "Signing up..." : "Sign up"}
      </button>
      <p className="text-sm">
        Have an account? <Link href="/login" className="underline">Log in</Link>
      </p>
    </form>
  );
}

"use client";

import { useActionState } from "react";
import { updateClubName } from "@/app/actions/club";

export default function SettingsForm({ currentName }: { currentName: string }) {
  const [state, formAction, pending] = useActionState(updateClubName, null);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-sm text-neutral-400">
        Club name
        <input
          name="name"
          defaultValue={currentName}
          required
          maxLength={60}
          className="rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-neutral-100 outline-none focus:border-neutral-500"
        />
      </label>

      {state?.error && <p role="alert" className="text-sm text-red-400">{state.error}</p>}
      {state?.saved && <p role="status" className="text-sm text-sky-300">Saved.</p>}

      <button
        disabled={pending}
        className="self-start rounded-md bg-white px-4 py-2 text-sm font-medium text-neutral-950 hover:bg-neutral-200 disabled:opacity-30"
      >
        {pending ? "Saving..." : "Save"}
      </button>
    </form>
  );
}

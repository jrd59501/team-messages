"use client";

import { useActionState, useState } from "react";
import { postMessage, type MessageState } from "@/app/actions/messages";

export default function MessageForm() {
  const [body, setBody] = useState("");

  const [state, formAction, pending] = useActionState(
    async (prev: MessageState, formData: FormData) => {
      const result = await postMessage(prev, formData);
      if (!result?.error) setBody("");
      return result;
    },
    null
  );

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <label htmlFor="new-message" className="sr-only">New message</label>
      <textarea
        id="new-message"
        name="body"
        rows={3}
        required
        maxLength={2000}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Write a message"
        className="rounded border px-3 py-2"
      />

      {state?.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}

      <button
        disabled={pending || !body.trim()}
        className="self-end rounded bg-black px-4 py-2 text-white disabled:opacity-50"
      >
        {pending ? "Posting..." : "Post"}
      </button>
    </form>
  );
}

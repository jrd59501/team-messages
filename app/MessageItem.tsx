"use client";

import { useActionState, useState } from "react";
import { updateMessage, deleteMessage, type MessageState } from "@/app/actions/messages";

type Props = {
  id: number;
  name: string;
  role: string;
  body: string;
  postedAt: string;
  edited: boolean;
  isMine: boolean;
};

export default function MessageItem({ id, name, role, body, postedAt, edited, isMine }: Props) {
  const [editing, setEditing] = useState(false);

  const [state, formAction, pending] = useActionState(
    async (prev: MessageState, formData: FormData) => {
      const result = await updateMessage(prev, formData);
      if (!result?.error) setEditing(false);
      return result;
    },
    null
  );

  return (
    <li className="border-b py-4">
      <div className="flex items-baseline gap-2 text-sm">
        <span className="font-semibold">{name}</span>
        <span className="rounded border px-1.5 text-xs">{role === "coach" ? "Coach" : "Parent"}</span>
        <span className="text-gray-500">
          {postedAt}
          {edited && " (edited)"}
        </span>
      </div>

      {editing ? (
        <form action={formAction} className="mt-2 flex flex-col gap-2">
          <input type="hidden" name="id" value={id} />
          <label htmlFor={`edit-${id}`} className="sr-only">Edit message</label>
          <textarea
            id={`edit-${id}`}
            name="body"
            defaultValue={body}
            rows={3}
            required
            maxLength={2000}
            className="rounded border px-3 py-2"
          />

          {state?.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}

          <div className="flex gap-2 self-end">
            <button type="button" onClick={() => setEditing(false)} className="rounded border px-3 py-1">
              Cancel
            </button>
            <button disabled={pending} className="rounded bg-black px-3 py-1 text-white disabled:opacity-50">
              {pending ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      ) : (
        <p className="mt-1 whitespace-pre-wrap">{body}</p>
      )}

      {isMine && !editing && (
        <div className="mt-2 flex gap-3 text-sm">
          <button onClick={() => setEditing(true)} className="underline">
            Edit
          </button>
          <form
            action={deleteMessage}
            onSubmit={(e) => {
              if (!confirm("Delete this message?")) e.preventDefault();
            }}
          >
            <input type="hidden" name="id" value={id} />
            <button className="text-red-600 underline">Delete</button>
          </form>
        </div>
      )}
    </li>
  );
}

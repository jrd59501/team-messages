"use client";

import { useActionState, useState } from "react";
import { updateMessage, deleteMessage, type MessageState } from "@/app/actions/messages";
import MessageForm from "./MessageForm";

type Props = {
  id: number;
  name: string;
  role: string;
  body: string;
  postedAt: string;
  edited: boolean;
  isMine: boolean;
  isReply?: boolean;
  children?: React.ReactNode;
};

export default function MessageItem({ id, name, role, body, postedAt, edited, isMine, isReply, children }: Props) {
  const [editing, setEditing] = useState(false);
  const [replying, setReplying] = useState(false);

  const [state, formAction, pending] = useActionState(
    async (prev: MessageState, formData: FormData) => {
      const result = await updateMessage(prev, formData);
      if (!result?.error) setEditing(false);
      return result;
    },
    null
  );

  const roleClass =
    role === "coach" ? "bg-sky-500/15 text-sky-300" : "bg-neutral-800 text-neutral-300";

  return (
    <li className={isReply ? "pt-4" : "border-b border-neutral-800 py-5"}>
      <div className="flex flex-wrap items-baseline gap-2 text-sm">
        <span className="font-medium">{name}</span>
        <span className={`rounded px-1.5 py-0.5 text-xs ${roleClass}`}>
          {role === "coach" ? "Coach" : "Parent"}
        </span>
        <span className="text-neutral-400">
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
            className="resize-none rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-neutral-100 outline-none focus:border-neutral-500"
          />

          {state?.error && <p role="alert" className="text-sm text-red-400">{state.error}</p>}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-md px-3 py-1.5 text-sm text-neutral-400 hover:text-neutral-100"
            >
              Cancel
            </button>
            <button
              disabled={pending}
              className="rounded-md bg-white px-4 py-1.5 text-sm font-medium text-neutral-950 hover:bg-neutral-200 disabled:opacity-40"
            >
              {pending ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      ) : (
        <p className="mt-1.5 whitespace-pre-wrap leading-relaxed text-neutral-200">{body}</p>
      )}

      {!editing && (
        <div className="mt-2 flex gap-4 text-sm text-neutral-400">
          {!isReply && (
            <button onClick={() => setReplying(true)} className="hover:text-neutral-100">
              Reply
            </button>
          )}
          {isMine && (
            <>
              <button onClick={() => setEditing(true)} className="hover:text-neutral-100">
                Edit
              </button>
              <form
                action={deleteMessage}
                onSubmit={(e) => {
                  const question = isReply ? "Delete this reply?" : "Delete this message and its replies?";
                  if (!confirm(question)) e.preventDefault();
                }}
              >
                <input type="hidden" name="id" value={id} />
                <button className="hover:text-red-400">Delete</button>
              </form>
            </>
          )}
        </div>
      )}

      {children}

      {replying && (
        <div className="mt-4 ml-4 border-l border-neutral-800 pl-4">
          <MessageForm parentId={id} onDone={() => setReplying(false)} />
        </div>
      )}
    </li>
  );
}

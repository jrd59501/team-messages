"use client";

import { useActionState, useState } from "react";
import { updateMessage, deleteMessage, togglePin, type MessageState } from "@/app/actions/messages";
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
  isPinned?: boolean;
  canPin?: boolean;
  children?: React.ReactNode;
};

// "Sarah Miller" -> "SM", "Coach" -> "C"
function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

export default function MessageItem({
  id, name, role, body, postedAt, edited, isMine, isReply, isPinned, canPin, children,
}: Props) {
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

  const isCoach = role === "coach";
  const avatarSize = isReply ? "h-6 w-6 text-[10px]" : "h-8 w-8 text-xs";
  const avatarColor = isCoach ? "bg-sky-500/20 text-sky-200" : "bg-neutral-800 text-neutral-300";
  const badgeColor = isCoach ? "bg-sky-500/15 text-sky-300" : "bg-neutral-800 text-neutral-300";
  const rowClass = isReply ? "pt-4" : "border-b border-neutral-800/70 py-5";

  return (
    <li className={`relative flex gap-3 motion-safe:animate-fade-in ${rowClass}`}>
      {/* Thin blue line marks coach posts */}
      {isCoach && !isReply && !isPinned && (
        <span aria-hidden="true" className="absolute -left-4 top-5 bottom-5 w-0.5 rounded-full bg-sky-400/50" />
      )}

      <div
        aria-hidden="true"
        className={`flex shrink-0 items-center justify-center rounded-full font-medium ${avatarSize} ${avatarColor}`}
      >
        {initials(name)}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm">
          <span className="font-medium">{name}</span>
          <span className={`rounded px-1.5 py-0.5 text-xs ${badgeColor}`}>
            {isCoach ? "Coach" : "Parent"}
          </span>
          <span className="text-neutral-400">
            {postedAt}
            {edited && " (edited)"}
          </span>
        </div>

        {editing ? (
          <form action={formAction} className="mt-2">
            <input type="hidden" name="id" value={id} />
            <label htmlFor={`edit-${id}`} className="sr-only">Edit message</label>
            <div className="rounded-lg border border-neutral-800 bg-neutral-900 focus-within:border-neutral-600">
              <textarea
                id={`edit-${id}`}
                name="body"
                defaultValue={body}
                rows={3}
                required
                maxLength={2000}
                className="block w-full resize-none bg-transparent px-3 pt-3 text-neutral-100 outline-none"
              />
              <div className="flex justify-end gap-2 px-2 pb-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="rounded-md px-3 py-1.5 text-sm text-neutral-400 hover:text-neutral-100"
                >
                  Cancel
                </button>
                <button
                  disabled={pending}
                  className="rounded-md bg-white px-3 py-1.5 text-sm font-medium text-neutral-950 hover:bg-neutral-200 disabled:opacity-30"
                >
                  {pending ? "Saving..." : "Save"}
                </button>
              </div>
            </div>
            {state?.error && <p role="alert" className="mt-2 text-sm text-red-400">{state.error}</p>}
          </form>
        ) : (
          <p className="mt-1 whitespace-pre-wrap break-words leading-relaxed text-neutral-200">{body}</p>
        )}

        {!editing && (
          <div className="mt-2 flex gap-4 text-sm text-neutral-400">
            {!isReply && (
              <button onClick={() => setReplying(true)} className="hover:text-neutral-100">
                Reply
              </button>
            )}
            {canPin && !isReply && (
              <form action={togglePin}>
                <input type="hidden" name="id" value={id} />
                <button className="hover:text-neutral-100">{isPinned ? "Unpin" : "Pin"}</button>
              </form>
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
          <div className="mt-4">
            <MessageForm parentId={id} onDone={() => setReplying(false)} />
          </div>
        )}
      </div>
    </li>
  );
}

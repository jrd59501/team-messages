"use client";

import { useActionState, useState } from "react";
import { postMessage, type MessageState } from "@/app/actions/messages";

type Props = {
  parentId?: number;
  onDone?: () => void;
};

export default function MessageForm({ parentId, onDone }: Props) {
  const [body, setBody] = useState("");
  const [showError, setShowError] = useState(false);
  const isReply = parentId !== undefined;
  const inputId = isReply ? `reply-${parentId}` : "new-message";

  const [state, formAction, pending] = useActionState(
    async (prev: MessageState, formData: FormData) => {
      const result = await postMessage(prev, formData);
      if (result?.error) {
        setShowError(true);
      } else {
        setBody("");
        onDone?.();
      }
      return result;
    },
    null
  );

  return (
    <form action={formAction} className="flex flex-col gap-2">
      {isReply && <input type="hidden" name="parentId" value={parentId} />}
      <label htmlFor={inputId} className="sr-only">
        {isReply ? "Reply" : "New message"}
      </label>
      <textarea
        id={inputId}
        name="body"
        rows={isReply ? 2 : 3}
        required
        maxLength={2000}
        value={body}
        onChange={(e) => {
          setBody(e.target.value);
          setShowError(false);
        }}
        placeholder={isReply ? "Write a reply" : "Write a message"}
        className="resize-none rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-neutral-100 outline-none placeholder:text-neutral-500 focus:border-neutral-500"
      />

      {showError && state?.error && (
        <p role="alert" className="text-sm text-red-400">{state.error}</p>
      )}

      <div className="flex justify-end gap-2">
        {isReply && (
          <button
            type="button"
            onClick={onDone}
            className="rounded-md px-3 py-1.5 text-sm text-neutral-400 hover:text-neutral-100"
          >
            Cancel
          </button>
        )}
        <button
          disabled={pending || !body.trim()}
          className="rounded-md bg-white px-4 py-1.5 text-sm font-medium text-neutral-950 hover:bg-neutral-200 disabled:opacity-40"
        >
          {pending ? "Posting..." : isReply ? "Reply" : "Post"}
        </button>
      </div>
    </form>
  );
}

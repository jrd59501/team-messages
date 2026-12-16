"use client";

import { useActionState, useRef, useState } from "react";
import { postMessage, type MessageState } from "@/app/actions/messages";

type Props = {
  parentId?: number;
  onDone?: () => void;
};

export default function MessageForm({ parentId, onDone }: Props) {
  const [body, setBody] = useState("");
  const [showError, setShowError] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isReply = parentId !== undefined;
  const inputId = isReply ? `reply-${parentId}` : "new-message";

  const [state, formAction, pending] = useActionState(
    async (prev: MessageState, formData: FormData) => {
      const result = await postMessage(prev, formData);
      if (result?.error) {
        setShowError(true);
      } else {
        setBody("");
        // Shrink the box back down after posting
        if (textareaRef.current) textareaRef.current.style.height = "auto";
        onDone?.();
      }
      return result;
    },
    null
  );

  return (
    <form action={formAction}>
      {isReply && <input type="hidden" name="parentId" value={parentId} />}
      <label htmlFor={inputId} className="sr-only">
        {isReply ? "Reply" : "New message"}
      </label>

      <div className="rounded-lg border border-neutral-800 bg-neutral-900 transition-colors focus-within:border-neutral-600">
        <textarea
          ref={textareaRef}
          id={inputId}
          name="body"
          rows={isReply ? 1 : 2}
          required
          maxLength={2000}
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            setShowError(false);
            // Grow the box to fit what's typed
            e.target.style.height = "auto";
            e.target.style.height = `${e.target.scrollHeight}px`;
          }}
          onKeyDown={(e) => {
            // Ctrl+Enter (or Cmd+Enter on Mac) posts
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
          placeholder={isReply ? "Write a reply" : "Write a message"}
          className="block max-h-80 w-full resize-none bg-transparent px-3 pt-3 text-neutral-100 outline-none placeholder:text-neutral-500"
        />

        <div className="flex items-center justify-end gap-2 px-2 pb-2">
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
            title="Ctrl+Enter"
            className="rounded-md bg-white px-3 py-1.5 text-sm font-medium text-neutral-950 hover:bg-neutral-200 disabled:opacity-30"
          >
            {pending ? "Posting..." : isReply ? "Reply" : "Post"}
          </button>
        </div>
      </div>

      {showError && state?.error && (
        <p role="alert" className="mt-2 text-sm text-red-400">{state.error}</p>
      )}
    </form>
  );
}

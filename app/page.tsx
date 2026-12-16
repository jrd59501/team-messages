import { Fragment } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import pool from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getClubName } from "@/lib/club";
import { logOut } from "@/app/actions/auth";
import ClubCrest from "./ClubCrest";
import MessageForm from "./MessageForm";
import MessageItem from "./MessageItem";

const TIME_ZONE = "America/New_York";

function formatTime(date: Date) {
  return date.toLocaleString("en-US", {
    timeZone: TIME_ZONE,
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// "Today", "Yesterday", or "Mon, Dec 14"
function dayLabel(date: Date) {
  const day = date.toLocaleDateString("en-US", { timeZone: TIME_ZONE });
  const today = new Date().toLocaleDateString("en-US", { timeZone: TIME_ZONE });
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toLocaleDateString("en-US", {
    timeZone: TIME_ZONE,
  });

  if (day === today) return "Today";
  if (day === yesterday) return "Yesterday";
  return date.toLocaleDateString("en-US", {
    timeZone: TIME_ZONE,
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export default async function Home() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const isCoach = user.role === "coach";
  const clubName = await getClubName();

  const result = await pool.query(
    `SELECT messages.id, messages.body, messages.created_at, messages.updated_at,
            messages.user_id, messages.parent_id, messages.pinned,
            users.name, approved_members.role
     FROM messages
     JOIN users ON users.id = messages.user_id
     JOIN approved_members ON approved_members.email = users.email
     ORDER BY messages.created_at DESC`
  );

  const allMessages = result.rows;
  const topLevel = allMessages.filter((message) => message.parent_id === null);
  const pinned = topLevel.filter((message) => message.pinned);
  const feed = topLevel.filter((message) => !message.pinned);

  // Replies show oldest first, under the message they answer
  function repliesFor(id: number) {
    return allMessages.filter((message) => message.parent_id === id).reverse();
  }

  function itemProps(message: (typeof allMessages)[number]) {
    return {
      id: message.id,
      name: message.name,
      role: message.role,
      body: message.body,
      postedAt: formatTime(message.created_at),
      edited: message.updated_at > message.created_at,
      isMine: message.user_id === user!.id,
    };
  }

  function renderMessage(message: (typeof allMessages)[number]) {
    const replies = repliesFor(message.id);
    return (
      <MessageItem key={message.id} {...itemProps(message)} isPinned={message.pinned} canPin={isCoach}>
        {replies.length > 0 && (
          <ul className="mt-1">
            {replies.map((reply) => (
              <MessageItem key={reply.id} {...itemProps(reply)} isReply />
            ))}
          </ul>
        )}
      </MessageItem>
    );
  }

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-neutral-800 bg-neutral-950/70 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-2xl items-center justify-between gap-4 px-4">
          <div className="flex min-w-0 items-center gap-3">
            <ClubCrest name={clubName} />
            <h1 className="truncate font-semibold">{clubName}</h1>
          </div>
          <div className="flex shrink-0 items-center gap-4 text-sm text-neutral-400">
            <span className="hidden sm:inline">{user.name}</span>
            {isCoach && (
              <Link href="/settings" className="hover:text-neutral-100">
                Settings
              </Link>
            )}
            <form action={logOut}>
              <button className="hover:text-neutral-100">Log out</button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl px-4 py-8">
        {pinned.length > 0 && (
          <section
            aria-labelledby="pinned-heading"
            className="mb-8 rounded-lg border border-sky-500/20 bg-sky-500/[0.04] px-4"
          >
            <h2 id="pinned-heading" className="pt-4 text-xs font-medium uppercase tracking-wide text-sky-300">
              Pinned
            </h2>
            <ul className="[&>li:last-child]:border-b-0">{pinned.map((message) => renderMessage(message))}</ul>
          </section>
        )}

        <MessageForm />

        {feed.length === 0 ? (
          <p className="mt-16 text-center text-neutral-400">No messages yet.</p>
        ) : (
          <ul className="mt-2">
            {feed.map((message, index) => {
              const label = dayLabel(message.created_at);
              const showDivider = index === 0 || label !== dayLabel(feed[index - 1].created_at);
              return (
                <Fragment key={message.id}>
                  {showDivider && (
                    <li className="flex items-center gap-3 pt-8 pb-1 text-xs font-medium text-neutral-400">
                      <span>{label}</span>
                      <span aria-hidden="true" className="h-px flex-1 bg-neutral-800" />
                    </li>
                  )}
                  {renderMessage(message)}
                </Fragment>
              );
            })}
          </ul>
        )}
      </main>
    </>
  );
}

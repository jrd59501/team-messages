import { redirect } from "next/navigation";
import pool from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { logOut } from "@/app/actions/auth";
import MessageForm from "./MessageForm";
import MessageItem from "./MessageItem";

function formatTime(date: Date) {
  return date.toLocaleString("en-US", {
    timeZone: "America/New_York",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default async function Home() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const result = await pool.query(
    `SELECT messages.id, messages.body, messages.created_at, messages.updated_at,
            messages.user_id, messages.parent_id, users.name, approved_members.role
     FROM messages
     JOIN users ON users.id = messages.user_id
     JOIN approved_members ON approved_members.email = users.email
     ORDER BY messages.created_at DESC`
  );

  const allMessages = result.rows;
  const topLevel = allMessages.filter((message) => message.parent_id === null);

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

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10">
      <header className="mb-8 flex items-center justify-between">
        <h1 className="text-lg font-semibold">Team Messages</h1>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-neutral-400">{user.name}</span>
          <form action={logOut}>
            <button className="text-neutral-400 hover:text-neutral-100">Log out</button>
          </form>
        </div>
      </header>

      <MessageForm />

      {topLevel.length === 0 ? (
        <p className="mt-10 text-neutral-400">No messages yet.</p>
      ) : (
        <ul className="mt-6">
          {topLevel.map((message) => {
            const replies = repliesFor(message.id);
            return (
              <MessageItem key={message.id} {...itemProps(message)}>
                {replies.length > 0 && (
                  <ul className="mt-2 ml-4 border-l border-neutral-800 pl-4">
                    {replies.map((reply) => (
                      <MessageItem key={reply.id} {...itemProps(reply)} isReply />
                    ))}
                  </ul>
                )}
              </MessageItem>
            );
          })}
        </ul>
      )}
    </main>
  );
}

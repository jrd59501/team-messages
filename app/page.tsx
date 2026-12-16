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
            messages.user_id, users.name, approved_members.role
     FROM messages
     JOIN users ON users.id = messages.user_id
     JOIN approved_members ON approved_members.email = users.email
     ORDER BY messages.created_at DESC`
  );

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-8">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold">Team Messages</h1>
        <div className="flex items-center gap-3 text-sm">
          <span>{user.name}</span>
          <form action={logOut}>
            <button className="underline">Log out</button>
          </form>
        </div>
      </header>

      <MessageForm />

      {result.rows.length === 0 ? (
        <p className="mt-8 text-gray-500">No messages yet.</p>
      ) : (
        <ul className="mt-6">
          {result.rows.map((message) => (
            <MessageItem
              key={message.id}
              id={message.id}
              name={message.name}
              role={message.role}
              body={message.body}
              postedAt={formatTime(message.created_at)}
              edited={message.updated_at > message.created_at}
              isMine={message.user_id === user.id}
            />
          ))}
        </ul>
      )}
    </main>
  );
}

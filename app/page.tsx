import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { logOut } from "@/app/actions/auth";

export default async function Home() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <main className="mx-auto mt-24 w-full max-w-sm px-4">
      <p>Signed in as {user.name} ({user.role})</p>
      <form action={logOut} className="mt-4">
        <button className="rounded border px-3 py-2">Log out</button>
      </form>
    </main>
  );
}


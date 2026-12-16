import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getClubName } from "@/lib/club";
import SettingsForm from "./SettingsForm";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "coach") redirect("/");

  const clubName = await getClubName();

  return (
    <main className="mx-auto w-full max-w-md px-4 py-16">
      <Link href="/" className="text-sm text-neutral-400 hover:text-neutral-100">
        Back to messages
      </Link>
      <h1 className="mt-6 mb-8 text-xl font-semibold">Club settings</h1>
      <SettingsForm currentName={clubName} />
    </main>
  );
}

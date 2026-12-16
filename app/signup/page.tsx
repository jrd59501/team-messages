import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getClubName } from "@/lib/club";
import ClubCrest from "@/app/ClubCrest";
import SignupForm from "./SignupForm";

export default async function SignupPage() {
  if (await getCurrentUser()) redirect("/");
  const clubName = await getClubName();

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-10 flex items-center gap-3">
          <ClubCrest name={clubName} size="lg" />
          <p className="font-medium text-neutral-300">{clubName}</p>
        </div>
        <h1 className="mb-6 text-xl font-semibold">Sign up</h1>
        <SignupForm />
      </div>
    </main>
  );
}

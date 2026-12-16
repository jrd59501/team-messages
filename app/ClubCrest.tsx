type Props = {
  name: string;
  size?: "sm" | "lg";
};

// Club initials in a badge: "Hornell Hawks" -> "HH"
export default function ClubCrest({ name, size = "sm" }: Props) {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  const sizeClass = size === "lg" ? "h-12 w-12 text-base" : "h-8 w-8 text-xs";

  return (
    <div
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-lg bg-sky-500/20 font-semibold text-sky-200 ring-1 ring-sky-400/30 ${sizeClass}`}
    >
      {letters}
    </div>
  );
}

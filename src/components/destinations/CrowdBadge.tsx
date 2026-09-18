import { Users } from "lucide-react";
import { cn } from "@/lib/utils";

const TONES: Record<string, string> = {
  Low: "bg-success/12 text-success",
  Moderate: "bg-accent/18 text-accent-foreground",
  High: "bg-destructive/12 text-destructive",
};

export function CrowdBadge({
  level,
  score,
  className,
}: {
  level: string;
  score?: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
        TONES[level] ?? TONES["Moderate"],
        className,
      )}
    >
      <Users className="size-3.5" aria-hidden="true" />
      {level} crowd
      {typeof score === "number" ? <span className="opacity-70">{score}/100</span> : null}
    </span>
  );
}

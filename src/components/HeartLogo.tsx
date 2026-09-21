import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";

export function HeartLogo({ className, beat = false }: { className?: string; beat?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-2xl hero-gradient shadow-card",
        beat && "animate-heartbeat",
        className ?? "size-10",
      )}
      aria-hidden="true"
    >
      <Heart className="size-1/2" fill="currentColor" strokeWidth={1.5} />
    </span>
  );
}

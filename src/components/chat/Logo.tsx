import { cn } from "@/lib/utils";

/** Monograma "C" com uma folha. */
export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-9 shrink-0", className)} role="img" aria-label="ContaClara Agro">
      <rect width="64" height="64" rx="16" fill={inverted ? "var(--sidebar-accent)" : "var(--primary)"} />
      <path
        d="M43.5 21.5A15.5 15.5 0 1 0 43.5 42.5"
        fill="none"
        stroke="var(--primary-foreground)"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path d="M31 36c0-8.5 6-13.5 16.5-13.5C47.5 32 42 37.5 33.5 37.5z" fill="var(--leaf)" />
    </svg>
  );
}

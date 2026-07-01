import { cn } from "@/lib/utils";
import { BRAND } from "@/data/seed-data";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "grid place-items-center rounded-lg bg-gradient-to-br from-primary to-indigo-600 text-primary-foreground shadow-sm",
        className
      )}
      aria-hidden
    >
      <svg viewBox="0 0 24 24" fill="none" className="h-[58%] w-[58%]">
        <path
          d="M4 5.5h2.2l2.3 9.8c.14.6.67 1.02 1.29 1.02h7.02c.6 0 1.13-.4 1.28-.98l1.7-6.4a.9.9 0 0 0-.87-1.14H7.2"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="10" cy="20" r="1.4" fill="currentColor" />
        <circle cx="17.5" cy="20" r="1.4" fill="currentColor" />
      </svg>
    </span>
  );
}

export function Brand({ className, markClass }: { className?: string; markClass?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <BrandMark className={cn("h-9 w-9", markClass)} />
      <span className="text-xl font-bold tracking-tight text-foreground">
        {BRAND.name}
      </span>
    </span>
  );
}

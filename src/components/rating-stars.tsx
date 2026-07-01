import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function RatingStars({
  rating,
  size = 14,
  className,
}: {
  rating: number;
  size?: number;
  className?: string;
}) {
  const full = Math.floor(rating);
  const hasHalf = rating - full >= 0.25 && rating - full < 0.75;
  const rounded = rating - full >= 0.75 ? full + 1 : full;

  return (
    <span className={cn("inline-flex items-center", className)} aria-label={`${rating} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => {
        const isFull = i < rounded;
        const isHalf = hasHalf && i === full;
        return (
          <span key={i} className="relative">
            <Star size={size} className="text-amber-300" fill="none" strokeWidth={1.5} />
            {(isFull || isHalf) && (
              <Star
                size={size}
                className="absolute inset-0 text-amber-400"
                fill="currentColor"
                strokeWidth={0}
                style={isHalf ? { clipPath: "inset(0 50% 0 0)" } : undefined}
              />
            )}
          </span>
        );
      })}
    </span>
  );
}

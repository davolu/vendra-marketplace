"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Heart } from "lucide-react";
import { toggleWishlistAction } from "@/app/actions";
import { cn } from "@/lib/utils";

export function WishlistButton({
  productId,
  initialSaved = false,
  canUse = false,
  variant = "icon",
  className,
}: {
  productId: string;
  initialSaved?: boolean;
  canUse?: boolean;
  variant?: "icon" | "full";
  className?: string;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  const [pending, startTransition] = useTransition();

  function onClick() {
    if (!canUse) {
      toast("Sign in as a buyer to save items");
      router.push("/login");
      return;
    }
    const next = !saved;
    setSaved(next); // optimistic
    startTransition(async () => {
      const res = await toggleWishlistAction(productId);
      if (!res.ok) {
        setSaved(!next);
        toast.error("Could not update wishlist");
        return;
      }
      setSaved(res.saved);
      toast[res.saved ? "success" : "message"](res.saved ? "Saved to wishlist" : "Removed from wishlist");
    });
  }

  if (variant === "full") {
    return (
      <button
        onClick={onClick}
        disabled={pending}
        className={cn(
          "inline-flex h-11 items-center justify-center gap-2 rounded-md border px-5 text-sm font-medium transition-colors hover:bg-accent",
          saved && "border-rose-200 bg-rose-50 text-rose-600",
          className
        )}
      >
        <Heart className={cn("h-4 w-4", saved && "fill-rose-500 text-rose-500")} />
        {saved ? "Saved" : "Save"}
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      disabled={pending}
      aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
      className={cn(
        "grid h-9 w-9 place-items-center rounded-full bg-card/90 text-muted-foreground shadow-sm backdrop-blur transition-all hover:scale-105 hover:text-rose-500",
        saved && "text-rose-500",
        className
      )}
    >
      <Heart className={cn("h-[18px] w-[18px]", saved && "fill-rose-500")} />
    </button>
  );
}

"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ShoppingCart, Check, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart, type CartItem } from "@/components/cart-provider";
import { cn } from "@/lib/utils";

type Payload = Omit<CartItem, "quantity">;

export function AddToCartButton({
  item,
  className,
  variant = "default",
  size = "default",
  withQuantity = false,
  label = "Add to cart",
}: {
  item: Payload;
  className?: string;
  variant?: "default" | "gold" | "outline" | "secondary";
  size?: "default" | "sm" | "lg";
  withQuantity?: boolean;
  label?: string;
}) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const soldOut = item.stock <= 0;

  function handleAdd() {
    if (soldOut) return;
    add(item, qty);
    setAdded(true);
    toast.success("Added to cart", { description: item.title });
    setTimeout(() => setAdded(false), 1400);
  }

  if (soldOut) {
    return (
      <Button variant="secondary" size={size} className={className} disabled>
        Sold out
      </Button>
    );
  }

  return (
    <div className={cn("flex items-center gap-3", withQuantity && "w-full")}>
      {withQuantity && (
        <div className="flex h-11 items-center rounded-md border">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="grid h-full w-10 place-items-center text-muted-foreground hover:text-foreground"
            aria-label="Decrease quantity"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-8 text-center text-sm font-semibold tabular-nums">{qty}</span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(item.stock, q + 1))}
            className="grid h-full w-10 place-items-center text-muted-foreground hover:text-foreground"
            aria-label="Increase quantity"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      )}
      <Button
        onClick={handleAdd}
        variant={variant}
        size={size}
        className={cn(withQuantity && "flex-1", className)}
      >
        {added ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
        {added ? "Added" : label}
      </Button>
    </div>
  );
}

"use client";

import { useState } from "react";
import { SmartImage } from "@/components/smart-image";
import { cn } from "@/lib/utils";

export function ProductGallery({ images, title }: { images: string[]; title: string }) {
  const gallery = images.length ? images : [""];
  const [active, setActive] = useState(0);

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row">
      {gallery.length > 1 && (
        <div className="flex gap-3 sm:flex-col">
          {gallery.map((img, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={cn(
                "h-16 w-16 overflow-hidden rounded-lg border-2 transition-colors",
                active === i ? "border-primary" : "border-transparent hover:border-border"
              )}
            >
              <SmartImage src={img} alt={`${title} ${i + 1}`} label={title} className="h-full w-full" />
            </button>
          ))}
        </div>
      )}
      <div className="flex-1 overflow-hidden rounded-2xl border bg-card shadow-card">
        <SmartImage src={gallery[active]} alt={title} label={title} className="aspect-square w-full" />
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Image with a graceful branded fallback. If the remote (Unsplash) image
 * fails to load, we render an attractive gradient tile with the label's
 * initial — so the storefront never shows a broken image on the live demo.
 */
export function SmartImage({
  src,
  alt,
  label,
  className,
  imgClassName,
  sizes,
}: {
  src: string;
  alt: string;
  label?: string;
  className?: string;
  imgClassName?: string;
  sizes?: string;
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const letter = (label ?? alt ?? "V").trim().charAt(0).toUpperCase() || "V";

  if (failed || !src) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-gradient-to-br from-secondary via-accent to-muted",
          className
        )}
        aria-label={alt}
      >
        <span className="text-4xl font-bold text-primary/40">{letter}</span>
      </div>
    );
  }

  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      {!loaded && <div className="absolute inset-0 animate-pulse bg-muted" />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        sizes={sizes}
        onError={() => setFailed(true)}
        onLoad={() => setLoaded(true)}
        className={cn(
          "h-full w-full object-cover transition-opacity duration-500",
          loaded ? "opacity-100" : "opacity-0",
          imgClassName
        )}
      />
    </div>
  );
}

import { useState } from "react";
import { cn, accentGradient } from "@/lib/cn";

interface PhotoProps {
  src?: string;
  alt: string;
  accent?: string;
  className?: string;
  imgClassName?: string;
  /** Render children (captions, overlays) on top of the image. */
  children?: React.ReactNode;
  /** Darkening scrim for text legibility. */
  scrim?: boolean;
  eager?: boolean;
}

/**
 * Image with a branded gradient + grain fallback. If `src` is missing or fails
 * to load, the gradient remains — so the layout always looks intentional.
 */
export function Photo({
  src,
  alt,
  accent = "wine",
  className,
  imgClassName,
  children,
  scrim,
  eager,
}: PhotoProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      style={{ backgroundImage: accentGradient(accent) }}
    >
      <div className="paper-grain absolute inset-0 opacity-25 mix-blend-overlay" />
      {src && !failed && (
        <img
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={cn(
            "absolute inset-0 h-full w-full object-cover transition-opacity duration-[1200ms] ease-out",
            loaded ? "opacity-100" : "opacity-0",
            imgClassName,
          )}
        />
      )}
      {scrim && (
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
      )}
      {children}
    </div>
  );
}

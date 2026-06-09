import { cn } from "@/lib/cn";

/**
 * The Rustic Roots emblem: a vine sprig with a grape cluster growing UP and
 * roots reaching DOWN, enclosed in a seal. Pure SVG, inherits `currentColor`.
 */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" aria-hidden role="img">
      {/* seal rings */}
      <circle cx="50" cy="50" r="47" stroke="currentColor" strokeWidth="1.4" opacity="0.55" />
      <circle cx="50" cy="50" r="41.5" stroke="currentColor" strokeWidth="0.8" opacity="0.35" />

      {/* central stem */}
      <path d="M50 34 C 50 44 50 52 50 60" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />

      {/* grape cluster (3 berries) */}
      <circle cx="50" cy="28" r="3.1" fill="currentColor" />
      <circle cx="44.6" cy="31.4" r="3.1" fill="currentColor" />
      <circle cx="55.4" cy="31.4" r="3.1" fill="currentColor" />
      <circle cx="50" cy="35.4" r="3.1" fill="currentColor" opacity="0.85" />

      {/* leaves */}
      <path
        d="M50 45 C 41 42 34 45 33 52 C 41 53 48 51 50 45 Z"
        fill="currentColor"
        opacity="0.9"
      />
      <path
        d="M50 47 C 59 44 66 47 67 54 C 59 55 52 53 50 47 Z"
        fill="currentColor"
        opacity="0.9"
      />
      <path d="M33 52 C 39 51 45 49 50 46" stroke="currentColor" strokeWidth="0.7" opacity="0.4" />
      <path d="M67 54 C 61 53 55 51 50 48" stroke="currentColor" strokeWidth="0.7" opacity="0.4" />

      {/* roots reaching down */}
      <path d="M50 60 C 47 66 43 70 39 75" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M50 60 C 53 66 57 70 61 75" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M50 62 C 50 68 50 72 50 78" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M44 67 C 42 69 40 70 37 71" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
      <path d="M56 67 C 58 69 60 70 63 71" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}

interface LogoProps {
  className?: string;
  markClassName?: string;
  /** show the "Rustic Roots" wordmark beside the mark */
  wordmark?: boolean;
  /** show the small est./location line */
  tagline?: boolean;
  stacked?: boolean;
}

export function Logo({
  className,
  markClassName,
  wordmark = true,
  tagline = false,
  stacked = false,
}: LogoProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-3 leading-none",
        stacked && "flex-col gap-1.5 text-center",
        className,
      )}
    >
      <Mark className={cn("h-9 w-9 shrink-0", markClassName)} />
      {wordmark && (
        <span className={cn("flex flex-col", stacked && "items-center")}>
          <span
            className="font-display text-[1.45rem] font-medium tracking-tight"
            style={{ lineHeight: 1 }}
          >
            Rustic Roots
          </span>
          {tagline && (
            <span className="eyebrow mt-1 text-[0.58rem] opacity-70">Auburn, Indiana · Est. 2016</span>
          )}
        </span>
      )}
    </span>
  );
}

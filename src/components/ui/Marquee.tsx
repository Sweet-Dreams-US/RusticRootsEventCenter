import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Seamless horizontal marquee — duplicates content and slides the track -50%. */
export function Marquee({
  children,
  className,
  slow = false,
  reverse = false,
}: {
  children: ReactNode;
  className?: string;
  slow?: boolean;
  reverse?: boolean;
}) {
  return (
    <div className={cn("group relative flex overflow-hidden", className)}>
      <div
        className={cn(
          "flex w-max shrink-0",
          slow ? "anim-marquee-slow" : "anim-marquee",
          reverse && "[animation-direction:reverse]",
        )}
      >
        <div className="flex items-center">{children}</div>
        <div className="flex items-center" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}

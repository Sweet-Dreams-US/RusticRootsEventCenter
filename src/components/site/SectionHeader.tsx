import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Reveal } from "@/components/ui/Reveal";

interface SectionHeaderProps {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: "left" | "center";
  className?: string;
  eyebrowClassName?: string;
  scriptOverline?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  intro,
  align = "center",
  className,
  eyebrowClassName,
  scriptOverline,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center" ? "items-center text-center mx-auto max-w-2xl" : "items-start text-left max-w-xl",
        className,
      )}
    >
      {scriptOverline && (
        <Reveal>
          <span className="font-script text-3xl leading-none text-clay">{scriptOverline}</span>
        </Reveal>
      )}
      {eyebrow && (
        <Reveal delay={0.05}>
          <span className={cn("eyebrow flex items-center gap-3 text-gold", eyebrowClassName)}>
            <span className="h-px w-8 bg-current opacity-60" />
            {eyebrow}
          </span>
        </Reveal>
      )}
      <Reveal delay={0.1}>
        <h2 className="display-md text-balance">{title}</h2>
      </Reveal>
      {intro && (
        <Reveal delay={0.18}>
          <p className="text-pretty text-lg leading-relaxed text-espresso/80">{intro}</p>
        </Reveal>
      )}
    </div>
  );
}

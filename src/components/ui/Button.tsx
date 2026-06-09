import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "gold" | "outline" | "ghost" | "cream" | "dark";
type Size = "sm" | "md" | "lg";

interface ButtonProps {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  to?: string;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  disabled?: boolean;
  full?: boolean;
}

const VARIANTS: Record<Variant, string> = {
  primary: "bg-wine text-cream hover:bg-wine-deep shadow-soft",
  gold: "bg-gradient-to-b from-honey to-gold text-ink hover:brightness-105 shadow-soft",
  outline: "border border-current text-current hover:bg-current/10",
  ghost: "text-current hover:bg-current/10",
  cream: "bg-cream text-ink hover:bg-bone shadow-soft",
  dark: "bg-ink text-cream hover:bg-espresso shadow-soft",
};

const SIZES: Record<Size, string> = {
  sm: "px-4 py-2 text-[0.8rem] gap-1.5",
  md: "px-6 py-3 text-sm gap-2",
  lg: "px-8 py-4 text-base gap-2.5",
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  className,
  to,
  href,
  onClick,
  type = "button",
  iconLeft,
  iconRight,
  disabled,
  full,
}: ButtonProps) {
  const classes = cn(
    "group inline-flex items-center justify-center rounded-full font-semibold tracking-wide transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none",
    VARIANTS[variant],
    SIZES[size],
    full && "w-full",
    className,
  );

  const inner = (
    <>
      {iconLeft}
      <span>{children}</span>
      {iconRight}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} onClick={onClick}>
        {inner}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={classes} onClick={onClick}>
        {inner}
      </a>
    );
  }
  return (
    <button type={type} className={classes} onClick={onClick} disabled={disabled}>
      {inner}
    </button>
  );
}

import type { ReactNode } from "react";
import { motion } from "motion/react";
import type { LucideIcon } from "lucide-react";
import { cn, ACCENTS } from "@/lib/cn";
import { initials } from "@/lib/format";

// ---- status → accent mapping (shared across pipeline, events, invoices) ----
export const STATUS_ACCENT: Record<string, string> = {
  new: "clay",
  contacted: "honey",
  tour: "gold",
  proposal: "sage",
  booked: "vine",
  lost: "stone",
  tentative: "honey",
  confirmed: "vine",
  completed: "sage",
  cancelled: "ember",
  needed: "ember",
  assigned: "honey",
  paid: "vine",
  partial: "honey",
  sent: "gold",
  overdue: "ember",
  draft: "stone",
  pending: "honey",
};

export function Card({
  children,
  className,
  pad = true,
}: {
  children: ReactNode;
  className?: string;
  pad?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-sand/70 bg-bone shadow-[0_1px_3px_rgba(74,51,40,0.05),0_8px_24px_-12px_rgba(74,51,40,0.10)]",
        pad && "p-5",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Pill({
  children,
  status,
  accent,
  className,
  dot = false,
}: {
  children: ReactNode;
  status?: string;
  accent?: string;
  className?: string;
  dot?: boolean;
}) {
  const key = accent ?? (status ? STATUS_ACCENT[status] ?? "stone" : "stone");
  const a = ACCENTS[key] ?? ACCENTS.stone;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold capitalize",
        className,
      )}
      style={{ backgroundColor: `color-mix(in oklab, ${a.solid} 16%, transparent)`, color: a.solid === "#dda94b" || key === "gold" || key === "honey" || key === "stone" ? "#6b5346" : a.solid }}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: a.solid }} />}
      {children}
    </span>
  );
}

export function StatCard({
  label,
  value,
  icon: Icon,
  accent = "wine",
  delta,
  hint,
}: {
  label: string;
  value: ReactNode;
  icon: LucideIcon;
  accent?: string;
  delta?: { value: string; up?: boolean };
  hint?: string;
}) {
  const a = ACCENTS[accent] ?? ACCENTS.wine;
  return (
    <Card className="relative overflow-hidden">
      <div
        className="absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-[0.10]"
        style={{ backgroundColor: a.solid }}
      />
      <div className="relative flex items-start justify-between">
        <div>
          <div className="text-[0.7rem] font-semibold uppercase tracking-widest text-cocoa/70">{label}</div>
          <div className="mt-2 font-display text-3xl text-ink">{value}</div>
        </div>
        <div
          className="grid h-10 w-10 place-items-center rounded-xl"
          style={{ backgroundColor: `color-mix(in oklab, ${a.solid} 14%, transparent)`, color: a.solid }}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {(delta || hint) && (
        <div className="relative mt-3 flex items-center gap-2 text-xs">
          {delta && (
            <span
              className={cn(
                "font-semibold",
                delta.up ? "text-vine" : "text-ember",
              )}
            >
              {delta.up ? "▲" : "▼"} {delta.value}
            </span>
          )}
          {hint && <span className="text-cocoa/60">{hint}</span>}
        </div>
      )}
    </Card>
  );
}

export function Avatar({
  name,
  hue = 20,
  size = 36,
  className,
}: {
  name: string;
  hue?: number;
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={cn("grid shrink-0 place-items-center rounded-full font-semibold text-white", className)}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.36,
        background: `linear-gradient(140deg, hsl(${hue} 48% 56%), hsl(${hue} 44% 38%))`,
      }}
      title={name}
    >
      {initials(name)}
    </span>
  );
}

export function SectionTitle({
  title,
  subtitle,
  icon: Icon,
  actions,
}: {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="flex items-center gap-3">
        {Icon && (
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-wine/10 text-wine">
            <Icon className="h-5 w-5" />
          </span>
        )}
        <div>
          <h1 className="font-display text-2xl leading-tight text-ink md:text-3xl">{title}</h1>
          {subtitle && <p className="text-sm text-cocoa/70">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

export function IconButton({
  icon: Icon,
  onClick,
  label,
  active,
  className,
}: {
  icon: LucideIcon;
  onClick?: () => void;
  label: string;
  active?: boolean;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "grid h-9 w-9 place-items-center rounded-lg border border-sand text-cocoa transition hover:bg-sand/50 hover:text-ink",
        active && "bg-wine text-cream hover:bg-wine hover:text-cream",
        className,
      )}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

export function Progress({ value, accent = "vine" }: { value: number; accent?: string }) {
  const a = ACCENTS[accent] ?? ACCENTS.vine;
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-sand/60">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="h-full rounded-full"
        style={{ backgroundColor: a.solid }}
      />
    </div>
  );
}

export function EmptyState({ icon: Icon, title, hint }: { icon: LucideIcon; title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-sand py-14 text-center">
      <Icon className="h-8 w-8 text-stone" />
      <p className="font-medium text-cocoa">{title}</p>
      {hint && <p className="text-sm text-cocoa/60">{hint}</p>}
    </div>
  );
}

/** Animated container for tab content. */
export function TabFade({ children, k }: { children: ReactNode; k: string }) {
  return (
    <motion.div
      key={k}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

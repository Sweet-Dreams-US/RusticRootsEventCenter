import { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  Settings as SettingsIcon,
  Building2,
  Clock,
  MapPin,
  Phone,
  Mail,
  Trees,
  Users,
  TriangleAlert,
  RotateCcw,
  Check,
} from "lucide-react";
import { useStore } from "@/lib/store";
import type { StaffRole } from "@/lib/types";
import { BRAND } from "@/lib/brand";
import { Card, Pill, Avatar, SectionTitle, TabFade } from "@/components/dashboard/kit";
import { cn, ACCENTS } from "@/lib/cn";

export function Settings() {
  const spaces = useStore((s) => s.spaces);
  const staff = useStore((s) => s.staff);
  const events = useStore((s) => s.events);
  const resetDemo = useStore((s) => s.resetDemo);

  // Purely-visual per-space "active" toggles (default on). Local state only.
  const [spaceActive, setSpaceActive] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(spaces.map((sp) => [sp.id, true])),
  );

  // Tour notifications toggle — cosmetic only.
  const [tourAlerts, setTourAlerts] = useState(true);

  // Group staff by role and count.
  const byRole = useMemo(() => {
    const map = new Map<StaffRole, typeof staff>();
    for (const member of staff) {
      const list = map.get(member.role) ?? [];
      list.push(member);
      map.set(member.role, list);
    }
    return Array.from(map.entries()).sort((a, b) => b[1].length - a[1].length);
  }, [staff]);

  return (
    <TabFade k="settings">
      <SectionTitle
        title="Settings"
        subtitle="Venue profile, spaces & demo controls"
        icon={SettingsIcon}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        {/* ---- Venue Profile (wide) ---- */}
        <Card className="lg:col-span-2">
          <CardHeading icon={Building2} accent="wine" title="Venue profile" hint="The core details guests and vendors see." />

          <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
            <Field label="Venue name" value={BRAND.fullName} />
            <Field label="Formerly" value={BRAND.legacy} hint={`Est. ${BRAND.established}`} />
            <Field
              label="Address"
              value={BRAND.address}
              icon={MapPin}
              full
            />
            <Field label="City" value={BRAND.city} />
            <Field label="State" value={BRAND.state} />
            <Field label="ZIP" value={BRAND.zip} />
            <Field label="Acres" value={`${BRAND.acres} acres`} icon={Trees} />
            <Field label="Phone" value={BRAND.phone} icon={Phone} />
            <Field label="Email" value={BRAND.email} icon={Mail} full />
          </div>

          <p className="mt-5 border-t border-sand/60 pt-3 text-xs text-cocoa/55">
            Profile details are managed by Sweet Dreams in this demo. Reach out to update the public listing.
          </p>
        </Card>

        {/* ---- Hours & Tours ---- */}
        <Card>
          <CardHeading icon={Clock} accent="gold" title="Hours & tours" hint="When the gates are open." />

          <ul className="divide-y divide-sand/60">
            {BRAND.hours.map((h) => {
              const closed = /closed/i.test(h.value);
              return (
                <li key={h.day} className="flex items-center justify-between py-2 text-sm">
                  <span className="font-medium text-ink">{h.day}</span>
                  <span className={cn("text-right", closed ? "text-stone" : "text-cocoa/75")}>
                    {h.value}
                  </span>
                </li>
              );
            })}
          </ul>

          <ToggleRow
            label="Tour request alerts"
            hint="Email me when a tour is requested"
            on={tourAlerts}
            onToggle={() => setTourAlerts((v) => !v)}
            className="mt-4 border-t border-sand/60 pt-4"
          />
        </Card>

        {/* ---- Event Spaces (wide) ---- */}
        <Card className="lg:col-span-2">
          <CardHeading
            icon={MapPin}
            accent="sage"
            title="Event spaces"
            hint={`${spaces.length} bookable spaces`}
          />

          <div className="space-y-2.5">
            {spaces.map((sp) => {
              const a = ACCENTS[sp.accent] ?? ACCENTS.wine;
              const on = spaceActive[sp.id] ?? true;
              return (
                <div
                  key={sp.id}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-sand/70 bg-linen/30 p-3"
                >
                  <span
                    className="h-3 w-3 shrink-0 rounded-full ring-2 ring-bone"
                    style={{ backgroundColor: a.solid }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-base leading-tight text-ink">{sp.name}</span>
                      <span className="text-[0.7rem] font-semibold uppercase tracking-wide text-cocoa/50">
                        {sp.kicker}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <Pill accent="stone">Seats {sp.capacity}</Pill>
                      {sp.features.slice(0, 2).map((f) => (
                        <span
                          key={f}
                          className="rounded-full bg-sand/50 px-2 py-0.5 text-[0.7rem] text-cocoa/70"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                  <Toggle
                    on={on}
                    label={`${sp.name} active`}
                    onToggle={() =>
                      setSpaceActive((prev) => ({ ...prev, [sp.id]: !(prev[sp.id] ?? true) }))
                    }
                  />
                </div>
              );
            })}
          </div>
        </Card>

        {/* ---- Team summary ---- */}
        <Card>
          <CardHeading
            icon={Users}
            accent="clay"
            title="Team"
            hint={`${staff.length} on the roster`}
          />

          <div className="mb-4 flex flex-wrap gap-1.5">
            {staff.map((m) => (
              <Avatar key={m.id} name={m.name} hue={m.hue} size={30} className="ring-2 ring-bone" />
            ))}
          </div>

          <ul className="space-y-1.5">
            {byRole.map(([role, members]) => (
              <li key={role} className="flex items-center justify-between text-sm">
                <span className="text-cocoa/75">{role}</span>
                <span className="font-display text-ink">{members.length}</span>
              </li>
            ))}
          </ul>
        </Card>

        {/* ---- Danger zone / Demo controls (wide) ---- */}
        <Card className="relative overflow-hidden border-ember/40 lg:col-span-3">
          <div
            className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full opacity-[0.08]"
            style={{ backgroundColor: ACCENTS.ember.solid }}
          />
          <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3">
              <span
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
                style={{
                  backgroundColor: `color-mix(in oklab, ${ACCENTS.ember.solid} 14%, transparent)`,
                  color: ACCENTS.ember.solid,
                }}
              >
                <TriangleAlert className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-xl text-ink">Demo controls</h2>
                <p className="mt-0.5 max-w-prose text-sm text-cocoa/70">
                  Reset restores all seeded inquiries, events, invoices, staff &amp; spaces to their
                  original demo state. Any changes you&apos;ve made will be discarded.
                </p>
                <p className="mt-1 text-xs text-cocoa/50">
                  Currently tracking {events.length} events across {spaces.length} spaces.
                </p>
              </div>
            </div>

            <ResetButton onReset={resetDemo} />
          </div>
        </Card>
      </div>
    </TabFade>
  );
}

/* ----------------------------- subcomponents ----------------------------- */

function CardHeading({
  icon: Icon,
  accent,
  title,
  hint,
}: {
  icon: typeof Building2;
  accent: string;
  title: string;
  hint?: string;
}) {
  const a = ACCENTS[accent] ?? ACCENTS.wine;
  return (
    <div className="mb-4 flex items-center gap-3">
      <span
        className="grid h-9 w-9 shrink-0 place-items-center rounded-xl"
        style={{
          backgroundColor: `color-mix(in oklab, ${a.solid} 14%, transparent)`,
          color: a.solid,
        }}
      >
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <h2 className="font-display text-xl leading-tight text-ink">{title}</h2>
        {hint && <p className="text-xs text-cocoa/60">{hint}</p>}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  hint,
  icon: Icon,
  full,
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: typeof MapPin;
  full?: boolean;
}) {
  return (
    <div className={cn(full && "sm:col-span-2")}>
      <div className="text-[0.65rem] font-semibold uppercase tracking-widest text-cocoa/55">
        {label}
      </div>
      <div className="mt-1 flex items-center gap-2 rounded-lg border border-sand/70 bg-linen/40 px-3 py-2">
        {Icon && <Icon className="h-4 w-4 shrink-0 text-stone" />}
        <span className="truncate text-sm font-medium text-ink">{value}</span>
        {hint && <span className="ml-auto shrink-0 text-xs text-cocoa/50">{hint}</span>}
      </div>
    </div>
  );
}

function Toggle({
  on,
  label,
  onToggle,
}: {
  on: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onToggle}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors",
        on ? "bg-vine" : "bg-stone/60",
      )}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 500, damping: 32 }}
        className="grid h-5 w-5 place-items-center rounded-full bg-cream shadow"
        style={{ marginLeft: on ? 22 : 2 }}
      >
        {on && <Check className="h-3 w-3 text-vine" />}
      </motion.span>
    </button>
  );
}

function ToggleRow({
  label,
  hint,
  on,
  onToggle,
  className,
}: {
  label: string;
  hint?: string;
  on: boolean;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between gap-3", className)}>
      <div>
        <div className="text-sm font-medium text-ink">{label}</div>
        {hint && <div className="text-xs text-cocoa/60">{hint}</div>}
      </div>
      <Toggle on={on} label={label} onToggle={onToggle} />
    </div>
  );
}

function ResetButton({ onReset }: { onReset: () => void }) {
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <div className="flex shrink-0 items-center gap-2">
        <span className="text-sm font-medium text-cocoa/70">Are you sure?</span>
        <button
          type="button"
          onClick={() => {
            onReset();
            setConfirming(false);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-ember px-4 py-2 text-sm font-semibold text-cream shadow-sm transition hover:brightness-95"
        >
          <RotateCcw className="h-4 w-4" /> Yes, reset
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="rounded-xl border border-sand px-4 py-2 text-sm font-semibold text-cocoa transition hover:bg-sand/40"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-ember/50 bg-ember/10 px-5 py-2.5 text-sm font-semibold text-ember transition hover:bg-ember hover:text-cream"
    >
      <RotateCcw className="h-4 w-4" /> Reset demo data
    </button>
  );
}

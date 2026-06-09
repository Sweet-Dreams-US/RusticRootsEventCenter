import { useMemo, useState } from "react";
import {
  Building2,
  Utensils,
  Wine,
  Camera,
  Flower2,
  Music,
  Hammer,
  ClipboardList,
  Truck,
  Package,
  Star,
  Phone,
  User,
  BadgeCheck,
} from "lucide-react";
import { useStore } from "@/lib/store";
import type { ResourceCategory, Vendor } from "@/lib/types";
import { Card, Pill, SectionTitle, EmptyState, TabFade } from "@/components/dashboard/kit";
import { cn, ACCENTS } from "@/lib/cn";

// Map each vendor category → a lucide icon + warm accent (mirrors Events.tsx CATEGORY_META).
const CATEGORY_META: Record<ResourceCategory, { icon: typeof Utensils; accent: string }> = {
  Catering: { icon: Utensils, accent: "clay" },
  "Bar Service": { icon: Wine, accent: "wine" },
  "Photo / Video": { icon: Camera, accent: "plum" },
  "Floral & Decor": { icon: Flower2, accent: "blush" },
  "Music / DJ": { icon: Music, accent: "gold" },
  "Setup & Breakdown": { icon: Hammer, accent: "vine" },
  Coordination: { icon: ClipboardList, accent: "sage" },
  Transportation: { icon: Truck, accent: "stone" },
  Rentals: { icon: Package, accent: "honey" },
};

const ALL = "All" as const;
type Filter = typeof ALL | ResourceCategory;

export function Vendors() {
  const vendors = useStore((s) => s.vendors);
  const [filter, setFilter] = useState<Filter>(ALL);

  // Distinct categories in the order they appear in CATEGORY_META, but only those present.
  const categories = useMemo(() => {
    const present = new Set(vendors.map((v) => v.category));
    return (Object.keys(CATEGORY_META) as ResourceCategory[]).filter((c) => present.has(c));
  }, [vendors]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { [ALL]: vendors.length };
    for (const v of vendors) map[v.category] = (map[v.category] ?? 0) + 1;
    return map;
  }, [vendors]);

  const preferredCount = useMemo(() => vendors.filter((v) => v.preferred).length, [vendors]);

  const list = useMemo(() => {
    const filtered = filter === ALL ? vendors : vendors.filter((v) => v.category === filter);
    // Preferred first, then by rating (desc), then name.
    return [...filtered].sort(
      (a, b) =>
        Number(b.preferred) - Number(a.preferred) ||
        b.rating - a.rating ||
        a.name.localeCompare(b.name),
    );
  }, [vendors, filter]);

  const chips: Filter[] = [ALL, ...categories];

  return (
    <TabFade k="vendors">
      <SectionTitle
        title="Preferred Vendors"
        subtitle="Your trusted partners for every celebration"
        icon={Building2}
        actions={
          <div className="flex items-center gap-2">
            <Pill accent="stone">{vendors.length} vendors</Pill>
            <Pill accent="gold" className="gap-1">
              <Star className="h-3.5 w-3.5 fill-current" /> {preferredCount} preferred
            </Pill>
          </div>
        }
      />

      {/* Category filter chips */}
      <div className="mb-5 flex flex-wrap gap-1.5">
        {chips.map((c) => {
          const active = filter === c;
          const Icon = c === ALL ? undefined : CATEGORY_META[c].icon;
          return (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition",
                active
                  ? "bg-wine text-cream"
                  : "border border-sand bg-bone text-cocoa hover:bg-sand/40",
              )}
            >
              {Icon && <Icon className="h-3.5 w-3.5" />}
              {c}
              <span
                className={cn(
                  "rounded-full px-1.5 text-xs font-bold",
                  active ? "bg-cream/25 text-cream" : "bg-sand/70 text-cocoa/70",
                )}
              >
                {counts[c] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* Vendor grid */}
      {list.length === 0 ? (
        <EmptyState icon={Building2} title="No vendors in this category" hint="Try another category filter." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((v) => (
            <VendorCard key={v.id} vendor={v} />
          ))}
        </div>
      )}
    </TabFade>
  );
}

function VendorCard({ vendor: v }: { vendor: Vendor }) {
  const meta = CATEGORY_META[v.category];
  const Icon = meta.icon;
  const a = ACCENTS[meta.accent] ?? ACCENTS.wine;

  return (
    <Card className="flex h-full flex-col transition hover:-translate-y-1 hover:shadow-lg">
      {/* Header: category badge + name + preferred */}
      <div className="flex items-start gap-3">
        <span
          className="grid h-12 w-12 shrink-0 place-items-center rounded-xl"
          style={{
            backgroundColor: `color-mix(in oklab, ${a.solid} 16%, transparent)`,
            color: a.solid,
          }}
        >
          <Icon className="h-6 w-6" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-lg leading-tight text-ink">{v.name}</h3>
            {v.preferred && (
              <span
                className="flex shrink-0 items-center gap-1 rounded-full bg-gold/15 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-gold"
                title="Preferred vendor"
              >
                <BadgeCheck className="h-3.5 w-3.5" /> Preferred
              </span>
            )}
          </div>
          <Pill accent={meta.accent} className="mt-1.5">
            {v.category}
          </Pill>
        </div>
      </div>

      {/* Star rating */}
      <div className="mt-4 flex items-center gap-1.5">
        <div className="flex items-center gap-0.5">
          {Array.from({ length: 5 }, (_, i) => (
            <Star
              key={i}
              className={cn(
                "h-4 w-4",
                i < v.rating ? "fill-gold text-gold" : "fill-sand/60 text-sand/60",
              )}
            />
          ))}
        </div>
        <span className="text-xs font-semibold text-cocoa/60">{v.rating.toFixed(1)}</span>
      </div>

      {/* Contact */}
      <div className="mt-4 space-y-1.5 text-sm text-cocoa/75">
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 shrink-0 text-stone" /> {v.contact}
        </div>
        <a
          href={`tel:${v.phone.replace(/[^\d+]/g, "")}`}
          className="flex w-fit items-center gap-2 text-cocoa/75 transition hover:text-wine"
        >
          <Phone className="h-4 w-4 shrink-0 text-stone" /> {v.phone}
        </a>
      </div>

      {/* Notes */}
      {v.notes && (
        <p className="mt-4 border-t border-sand/60 pt-3 text-sm leading-relaxed text-espresso/75">
          {v.notes}
        </p>
      )}
    </Card>
  );
}

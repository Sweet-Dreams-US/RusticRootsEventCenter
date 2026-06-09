import { useMemo } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import {
  BarChart3,
  Trophy,
  Target,
  Receipt,
  Inbox,
  Filter,
  Radio,
  PartyPopper,
  CalendarRange,
  Building2,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { PIPELINE } from "@/lib/types";
import type { EventType, LeadSource, PipelineStage } from "@/lib/types";
import { currency, compactCurrency, num, monthShort } from "@/lib/format";
import { Card, StatCard, Pill, SectionTitle, TabFade } from "@/components/dashboard/kit";
import { ACCENTS } from "@/lib/cn";

// Shared tooltip style — matches Overview.tsx.
const TOOLTIP_STYLE = {
  borderRadius: 12,
  border: "1px solid #e7d8c0",
  background: "#fcf8f0",
  fontSize: 13,
} as const;

// Booking statuses that represent realized/committed revenue.
const REVENUE_STATUSES = new Set(["confirmed", "completed"]);

// Palette used to color categorical series (lead sources, event types).
const SERIES_ACCENTS = ["wine", "clay", "gold", "sage", "honey", "plum", "vine", "blush"] as const;

interface FunnelRow {
  key: PipelineStage;
  label: string;
  accent: string;
  count: number;
}
interface SourceRow {
  name: LeadSource;
  value: number;
  accent: string;
}
interface TypeRow {
  type: EventType;
  count: number;
  accent: string;
}
interface MonthRow {
  month: string;
  count: number;
  value: number;
}
interface SpaceRow {
  id: string;
  name: string;
  accent: string;
  value: number;
}

export function Reports() {
  const { inquiries, events, transactions, spaces } = useStore();

  // ---- KPIs ----
  const kpis = useMemo(() => {
    const total = inquiries.length;
    const booked = inquiries.filter((q) => q.stage === "booked").length;
    const lost = inquiries.filter((q) => q.stage === "lost").length;
    const decided = booked + lost;
    const winRate = decided > 0 ? Math.round((booked / decided) * 100) : 0;
    const conversion = total > 0 ? Math.round((booked / total) * 100) : 0;

    const revenueEvents = events.filter((e) => REVENUE_STATUSES.has(e.status));
    const bookedValue = revenueEvents.reduce((s, e) => s + e.contractValue, 0);
    const avgBooking = revenueEvents.length > 0 ? bookedValue / revenueEvents.length : 0;

    return { total, booked, lost, winRate, conversion, avgBooking, bookedCount: revenueEvents.length };
  }, [inquiries, events]);

  // ---- Pipeline funnel (counts per stage, in PIPELINE order) ----
  const funnel = useMemo<FunnelRow[]>(
    () =>
      PIPELINE.map((stage) => ({
        key: stage.key,
        label: stage.label,
        accent: stage.accent,
        count: inquiries.filter((q) => q.stage === stage.key).length,
      })),
    [inquiries],
  );
  const funnelMax = Math.max(...funnel.map((f) => f.count), 1);

  // ---- Lead sources ----
  const sources = useMemo<SourceRow[]>(() => {
    const counts = new Map<LeadSource, number>();
    inquiries.forEach((q) => counts.set(q.source, (counts.get(q.source) ?? 0) + 1));
    return Array.from(counts.entries())
      .map(([name, value], i) => ({
        name,
        value,
        accent: SERIES_ACCENTS[i % SERIES_ACCENTS.length],
      }))
      .sort((a, b) => b.value - a.value);
  }, [inquiries]);

  // ---- Bookings by event type ----
  const byType = useMemo<TypeRow[]>(() => {
    const counts = new Map<EventType, number>();
    events.forEach((e) => counts.set(e.eventType, (counts.get(e.eventType) ?? 0) + 1));
    return Array.from(counts.entries())
      .map(([type, count], i) => ({
        type,
        count,
        accent: SERIES_ACCENTS[i % SERIES_ACCENTS.length],
      }))
      .sort((a, b) => b.count - a.count);
  }, [events]);
  const typeMax = Math.max(...byType.map((t) => t.count), 1);

  // ---- Bookings by month (2026) ----
  const byMonth = useMemo<MonthRow[]>(() => {
    const counts: number[] = Array(12).fill(0);
    const values: number[] = Array(12).fill(0);
    events
      .filter((e) => e.date.startsWith("2026") && e.status !== "cancelled")
      .forEach((e) => {
        const mo = Number(e.date.slice(5, 7)) - 1;
        if (mo >= 0 && mo < 12) {
          counts[mo] += 1;
          values[mo] += e.contractValue;
        }
      });
    return counts.map((count, i) => ({ month: monthShort(i), count, value: values[i] }));
  }, [events]);
  const monthMax = Math.max(...byMonth.map((m) => m.count), 1);

  // ---- Revenue by space (confirmed / completed contract value) ----
  const bySpace = useMemo<SpaceRow[]>(() => {
    const totals = new Map<string, number>();
    events
      .filter((e) => REVENUE_STATUSES.has(e.status))
      .forEach((e) => totals.set(e.space, (totals.get(e.space) ?? 0) + e.contractValue));
    return spaces
      .map((sp) => ({
        id: sp.id,
        name: sp.name,
        accent: sp.accent,
        value: totals.get(sp.id) ?? 0,
      }))
      .filter((s) => s.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [events, spaces]);
  const spaceMax = Math.max(...bySpace.map((s) => s.value), 1);
  const spaceTotal = bySpace.reduce((s, x) => s + x.value, 0);

  // Committed (confirmed + completed) booked revenue, for context strip.
  const committedRevenue = useMemo(
    () =>
      events
        .filter((e) => REVENUE_STATUSES.has(e.status))
        .reduce((s, e) => s + e.contractValue, 0),
    [events],
  );
  const collectedYTD = useMemo(
    () =>
      transactions
        .filter((t) => t.type === "income" && t.status === "paid" && t.date.startsWith("2026"))
        .reduce((s, t) => s + t.amount, 0),
    [transactions],
  );

  return (
    <TabFade k="reports">
      <SectionTitle
        title="Reports & Insights"
        subtitle="How leads convert, what books, and where the revenue comes from"
        icon={BarChart3}
      />

      {/* KPI row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Win Rate"
          value={`${kpis.winRate}%`}
          icon={Trophy}
          accent="vine"
          hint={`${kpis.booked} won · ${kpis.lost} lost`}
        />
        <StatCard
          label="Conversion"
          value={`${kpis.conversion}%`}
          icon={Target}
          accent="wine"
          hint={`${kpis.booked} of ${kpis.total} inquiries`}
        />
        <StatCard
          label="Avg Booking"
          value={compactCurrency(kpis.avgBooking)}
          icon={Receipt}
          accent="gold"
          hint={`${kpis.bookedCount} booked events`}
        />
        <StatCard
          label="Total Inquiries"
          value={num(kpis.total)}
          icon={Inbox}
          accent="clay"
          hint="all-time pipeline"
        />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        {/* Pipeline funnel */}
        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <Filter className="h-5 w-5 text-wine" />
            <div>
              <h2 className="font-display text-xl text-ink">Pipeline funnel</h2>
              <p className="text-sm text-cocoa/60">Inquiries by stage</p>
            </div>
          </div>
          <div className="space-y-3">
            {funnel.map((row) => {
              const a = ACCENTS[row.accent] ?? ACCENTS.stone;
              const pct = (row.count / funnelMax) * 100;
              const share = kpis.total > 0 ? Math.round((row.count / kpis.total) * 100) : 0;
              return (
                <div key={row.key} className="flex items-center gap-3">
                  <div className="w-28 shrink-0 text-right text-sm font-medium text-cocoa">
                    {row.label}
                  </div>
                  <div className="relative h-9 flex-1 overflow-hidden rounded-lg bg-sand/40">
                    <div
                      className="flex h-full items-center rounded-lg px-3 transition-all"
                      style={{
                        width: `${Math.max(pct, row.count > 0 ? 8 : 0)}%`,
                        backgroundColor: a.solid,
                      }}
                    >
                      <span className="text-sm font-bold" style={{ color: a.text }}>
                        {row.count > 0 ? row.count : ""}
                      </span>
                    </div>
                    {row.count === 0 && (
                      <span className="absolute inset-y-0 left-3 flex items-center text-sm font-semibold text-stone">
                        0
                      </span>
                    )}
                  </div>
                  <div className="w-10 shrink-0 text-right text-xs font-semibold text-cocoa/60">
                    {share}%
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Lead sources */}
        <Card>
          <div className="mb-2 flex items-center gap-2">
            <Radio className="h-5 w-5 text-clay" />
            <div>
              <h2 className="font-display text-xl text-ink">Lead sources</h2>
              <p className="text-sm text-cocoa/60">Where inquiries originate</p>
            </div>
          </div>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sources}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={42}
                  outerRadius={70}
                  paddingAngle={2}
                  stroke="#fcf8f0"
                  strokeWidth={2}
                >
                  {sources.map((s) => (
                    <Cell key={s.name} fill={(ACCENTS[s.accent] ?? ACCENTS.stone).solid} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v, n) => [`${Number(v)} inquiries`, String(n)]}
                  contentStyle={TOOLTIP_STYLE}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1.5">
            {sources.map((s) => (
              <div key={s.name} className="flex items-center gap-1.5 text-xs text-cocoa">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: (ACCENTS[s.accent] ?? ACCENTS.stone).solid }}
                />
                <span className="font-medium">{s.name}</span>
                <span className="text-cocoa/50">{s.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        {/* Bookings by event type */}
        <Card>
          <div className="mb-4 flex items-center gap-2">
            <PartyPopper className="h-5 w-5 text-gold" />
            <div>
              <h2 className="font-display text-xl text-ink">Bookings by event type</h2>
              <p className="text-sm text-cocoa/60">All events on the books</p>
            </div>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={byType}
                layout="vertical"
                margin={{ top: 4, right: 16, bottom: 0, left: 0 }}
              >
                <XAxis type="number" hide allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="type"
                  tickLine={false}
                  axisLine={false}
                  width={108}
                  tick={{ fill: "#6b5346", fontSize: 12 }}
                />
                <Tooltip
                  cursor={{ fill: "rgba(111,38,64,0.06)" }}
                  formatter={(v) => [`${Number(v)} event${Number(v) === 1 ? "" : "s"}`, "Bookings"]}
                  contentStyle={TOOLTIP_STYLE}
                />
                <Bar dataKey="count" radius={[0, 8, 8, 0]} maxBarSize={26}>
                  {byType.map((t) => (
                    <Cell
                      key={t.type}
                      fill={(ACCENTS[t.accent] ?? ACCENTS.wine).solid}
                      fillOpacity={t.count === typeMax ? 1 : 0.78}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Bookings by month */}
        <Card>
          <div className="mb-4 flex items-center gap-2">
            <CalendarRange className="h-5 w-5 text-vine" />
            <div>
              <h2 className="font-display text-xl text-ink">Bookings by month</h2>
              <p className="text-sm text-cocoa/60">Events across 2026</p>
            </div>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byMonth} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  interval={0}
                  tick={{ fill: "#6b5346", fontSize: 11 }}
                />
                <Tooltip
                  cursor={{ fill: "rgba(111,38,64,0.06)" }}
                  labelFormatter={(label, payload) => {
                    const row = payload?.[0]?.payload as MonthRow | undefined;
                    return row && row.value ? `${label} · ${currency(row.value)}` : String(label);
                  }}
                  formatter={(v) => [`${Number(v)} event${Number(v) === 1 ? "" : "s"}`, "Booked"]}
                  contentStyle={TOOLTIP_STYLE}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={34}>
                  {byMonth.map((m, i) => (
                    <Cell
                      key={i}
                      fill={m.count === monthMax && m.count > 0 ? ACCENTS.wine.solid : "#caa6ad"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Revenue by space */}
      <Card className="mt-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-wine" />
            <div>
              <h2 className="font-display text-xl text-ink">Revenue by space</h2>
              <p className="text-sm text-cocoa/60">Contracted value of confirmed &amp; completed events</p>
            </div>
          </div>
          <Pill accent="vine">{currency(spaceTotal)} booked</Pill>
        </div>
        {bySpace.length > 0 ? (
          <div className="space-y-4">
            {bySpace.map((sp) => {
              const a = ACCENTS[sp.accent] ?? ACCENTS.wine;
              const pct = (sp.value / spaceMax) * 100;
              const share = spaceTotal > 0 ? Math.round((sp.value / spaceTotal) * 100) : 0;
              return (
                <div key={sp.id}>
                  <div className="mb-1 flex items-baseline justify-between gap-3">
                    <span className="text-sm font-semibold text-ink">{sp.name}</span>
                    <span className="text-sm tabular-nums text-cocoa">
                      {currency(sp.value)}
                      <span className="ml-2 text-xs text-cocoa/50">{share}%</span>
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-sand/50">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${Math.max(pct, 2)}%`, backgroundColor: a.solid }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="py-6 text-center text-sm text-cocoa/60">No booked revenue yet.</p>
        )}
        <div className="mt-5 flex flex-wrap gap-2 border-t border-sand/60 pt-4 text-xs text-cocoa/70">
          <Pill accent="gold">{currency(committedRevenue)} committed</Pill>
          <Pill accent="sage">{currency(collectedYTD)} collected YTD</Pill>
          <span className="self-center text-cocoa/50">
            Across {kpis.bookedCount} confirmed &amp; completed events
          </span>
        </div>
      </Card>
    </TabFade>
  );
}

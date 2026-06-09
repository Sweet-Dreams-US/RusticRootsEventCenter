import { useMemo } from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, Tooltip, Cell } from "recharts";
import {
  Wallet,
  CalendarHeart,
  Inbox,
  TrendingUp,
  ArrowRight,
  PhoneCall,
  AlertCircle,
  Hammer,
  ChevronRight,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { TODAY, TODAY_ISO } from "@/lib/clock";
import { currency, compactCurrency, formatDate, relativeFromNow, monthShort } from "@/lib/format";
import { Card, StatCard, Pill, Avatar, TabFade } from "@/components/dashboard/kit";
import { cn, ACCENTS } from "@/lib/cn";

const ACTIVE_STAGES = ["new", "contacted", "tour", "proposal"];

export function Overview({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const { inquiries, events, transactions, invoices, staff, spaces, role } = useStore();

  const stats = useMemo(() => {
    const revenueYTD = transactions
      .filter((t) => t.type === "income" && t.status === "paid" && t.date.startsWith("2026"))
      .reduce((s, t) => s + t.amount, 0);
    const upcoming = events
      .filter((e) => e.date >= TODAY_ISO && e.status !== "cancelled" && e.status !== "completed")
      .sort((a, b) => a.date.localeCompare(b.date));
    const newInq = inquiries.filter((q) => q.stage === "new");
    const pipelineValue = inquiries
      .filter((q) => ACTIVE_STAGES.includes(q.stage))
      .reduce((s, q) => s + q.estValue, 0);
    return { revenueYTD, upcoming, newInq, pipelineValue };
  }, [transactions, events, inquiries]);

  const monthly = useMemo(() => {
    const m: number[] = Array(6).fill(0);
    transactions
      .filter((t) => t.type === "income" && t.status === "paid" && t.date.startsWith("2026"))
      .forEach((t) => {
        const mo = Number(t.date.slice(5, 7)) - 1;
        if (mo >= 0 && mo < 6) m[mo] += t.amount;
      });
    return m.map((v, i) => ({ month: monthShort(i), value: v }));
  }, [transactions]);

  const callbacks = useMemo(
    () =>
      inquiries
        .filter((q) => q.callbackAt && q.stage !== "booked" && q.stage !== "lost")
        .sort((a, b) => (a.callbackAt! < b.callbackAt! ? -1 : 1)),
    [inquiries],
  );
  const overdueInvoices = invoices.filter((i) => i.status === "overdue");
  const resourcesNeeded = useMemo(
    () =>
      events
        .filter((e) => e.date >= TODAY_ISO && e.status !== "cancelled")
        .flatMap((e) => e.resources.filter((r) => r.status === "needed").map((r) => ({ e, r })))
        .slice(0, 4),
    [events],
  );

  const greetName = role === "admin" ? "Rachel" : "JR";
  const maxMonth = Math.max(...monthly.map((m) => m.value), 1);

  return (
    <TabFade k="overview">
      {/* Greeting */}
      <div className="mb-6">
        <p className="font-script text-3xl text-clay">welcome back, {greetName}</p>
        <h1 className="font-display text-3xl text-ink md:text-4xl">Here's your venue at a glance.</h1>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Revenue · YTD" value={currency(stats.revenueYTD)} icon={Wallet} accent="vine" delta={{ value: "18%", up: true }} hint="vs. last year" />
        <StatCard label="Upcoming Events" value={stats.upcoming.length} icon={CalendarHeart} accent="wine" hint="confirmed & tentative" />
        <StatCard label="New Inquiries" value={stats.newInq.length} icon={Inbox} accent="clay" hint="awaiting first call" />
        <StatCard label="Pipeline Value" value={compactCurrency(stats.pipelineValue)} icon={TrendingUp} accent="gold" hint="open opportunities" />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        {/* Revenue chart */}
        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl text-ink">Revenue</h2>
              <p className="text-sm text-cocoa/60">Collected payments · 2026</p>
            </div>
            <button onClick={() => onNavigate("accounting")} className="flex items-center gap-1 text-sm font-semibold text-wine hover:underline">
              Accounting <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: "#6b5346", fontSize: 12 }} />
                <Tooltip
                  cursor={{ fill: "rgba(111,38,64,0.06)" }}
                  formatter={(v) => [currency(Number(v)), "Collected"]}
                  contentStyle={{ borderRadius: 12, border: "1px solid #e7d8c0", background: "#fcf8f0", fontSize: 13 }}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={46}>
                  {monthly.map((m, i) => (
                    <Cell key={i} fill={m.value === maxMonth ? ACCENTS.wine.solid : "#caa6ad"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Needs attention */}
        <Card>
          <div className="mb-4 flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-clay" />
            <h2 className="font-display text-xl text-ink">Needs attention</h2>
          </div>
          <div className="space-y-3">
            <AttnRow
              icon={Inbox}
              accent="clay"
              label={`${stats.newInq.length} new inquiries`}
              hint="Awaiting first contact"
              onClick={() => onNavigate("inquiries")}
            />
            <AttnRow
              icon={PhoneCall}
              accent="honey"
              label={`${callbacks.length} callbacks scheduled`}
              hint={callbacks[0] ? `Next: ${callbacks[0].name}` : "All clear"}
              onClick={() => onNavigate("inquiries")}
            />
            <AttnRow
              icon={Hammer}
              accent="ember"
              label={`${resourcesNeeded.length}+ resources to assign`}
              hint="Across upcoming events"
              onClick={() => onNavigate("events")}
            />
            <AttnRow
              icon={Wallet}
              accent="ember"
              label={`${overdueInvoices.length} overdue invoice${overdueInvoices.length === 1 ? "" : "s"}`}
              hint={overdueInvoices[0] ? currency(overdueInvoices[0].total - overdueInvoices[0].paid) + " outstanding" : "Nothing overdue"}
              onClick={() => onNavigate(role === "admin" ? "accounting" : "events")}
            />
          </div>
        </Card>
      </div>

      {/* Upcoming events */}
      <Card className="mt-5" pad={false}>
        <div className="flex items-center justify-between px-5 py-4">
          <h2 className="font-display text-xl text-ink">Upcoming events</h2>
          <button onClick={() => onNavigate("events")} className="flex items-center gap-1 text-sm font-semibold text-wine hover:underline">
            All events <ArrowRight className="h-4 w-4" />
          </button>
        </div>
        <div className="divide-y divide-sand/60">
          {stats.upcoming.slice(0, 5).map((e) => {
            const space = spaces.find((s) => s.id === e.space);
            const team = e.staffIds.map((id) => staff.find((s) => s.id === id)).filter(Boolean);
            return (
              <button
                key={e.id}
                onClick={() => onNavigate("events")}
                className="flex w-full items-center gap-4 px-5 py-3.5 text-left transition hover:bg-sand/30"
              >
                <div
                  className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl text-cream"
                  style={{ backgroundColor: (ACCENTS[e.accent] ?? ACCENTS.wine).solid }}
                >
                  <span className="text-[0.6rem] font-bold uppercase leading-none">
                    {monthShort(Number(e.date.slice(5, 7)) - 1)}
                  </span>
                  <span className="font-display text-lg leading-none">{Number(e.date.slice(8, 10))}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold text-ink">{e.title}</div>
                  <div className="truncate text-sm text-cocoa/65">
                    {space?.name} · {e.guestCount} guests · {relativeFromNow(e.date, TODAY)}
                  </div>
                </div>
                <div className="hidden -space-x-2 sm:flex">
                  {team.slice(0, 4).map((s) => (
                    <Avatar key={s!.id} name={s!.name} hue={s!.hue} size={28} className="ring-2 ring-bone" />
                  ))}
                </div>
                <Pill status={e.status} dot>{e.status}</Pill>
                <ChevronRight className="h-4 w-4 text-stone" />
              </button>
            );
          })}
        </div>
      </Card>
    </TabFade>
  );
}

function AttnRow({
  icon: Icon,
  label,
  hint,
  accent,
  onClick,
}: {
  icon: typeof Inbox;
  label: string;
  hint: string;
  accent: string;
  onClick: () => void;
}) {
  const a = ACCENTS[accent] ?? ACCENTS.clay;
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-xl border border-transparent px-2 py-2 text-left transition hover:border-sand hover:bg-sand/30"
    >
      <span
        className="grid h-9 w-9 shrink-0 place-items-center rounded-lg"
        style={{ backgroundColor: `color-mix(in oklab, ${a.solid} 15%, transparent)`, color: a.solid }}
      >
        <Icon className="h-[18px] w-[18px]" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-ink">{label}</span>
        <span className="block truncate text-xs text-cocoa/60">{hint}</span>
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-stone" />
    </button>
  );
}

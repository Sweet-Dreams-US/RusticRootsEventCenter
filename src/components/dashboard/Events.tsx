import { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  CalendarHeart,
  ChevronLeft,
  Users,
  MapPin,
  Clock,
  Utensils,
  Wine,
  Camera,
  Flower2,
  Music,
  Hammer,
  ClipboardList,
  Truck,
  Package,
  Plus,
  Check,
  CircleDollarSign,
  ListChecks,
  ChevronRight,
} from "lucide-react";
import { useStore } from "@/lib/store";
import type { EventBooking, ResourceCategory, ResourceStatus, BookingStatus } from "@/lib/types";
import { TODAY_ISO } from "@/lib/clock";
import { currency, formatDate, formatTime } from "@/lib/format";
import { Card, Pill, Avatar, SectionTitle, IconButton, Progress, TabFade } from "@/components/dashboard/kit";
import { cn, ACCENTS } from "@/lib/cn";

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

const RES_CYCLE: ResourceStatus[] = ["needed", "assigned", "confirmed"];
const FILTERS = [
  { key: "upcoming", label: "Upcoming" },
  { key: "tentative", label: "Tentative" },
  { key: "completed", label: "Past" },
  { key: "all", label: "All" },
] as const;

export function Events() {
  const events = useStore((s) => s.events);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("upcoming");

  const selected = events.find((e) => e.id === selectedId) ?? null;

  const list = useMemo(() => {
    const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date));
    if (filter === "all") return sorted;
    if (filter === "upcoming")
      return sorted.filter((e) => e.date >= TODAY_ISO && e.status !== "cancelled" && e.status !== "completed");
    if (filter === "tentative") return sorted.filter((e) => e.status === "tentative");
    return sorted.filter((e) => e.status === "completed").reverse();
  }, [events, filter]);

  if (selected) return <EventDetail event={selected} onBack={() => setSelectedId(null)} />;

  return (
    <TabFade k="events">
      <SectionTitle title="Events & Bookings" subtitle={`${events.length} total events`} icon={CalendarHeart} />

      <div className="mb-5 flex gap-1.5 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={cn(
              "shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold transition",
              filter === f.key ? "bg-wine text-cream" : "border border-sand bg-bone text-cocoa hover:bg-sand/40",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map((e) => (
          <EventCard key={e.id} event={e} onOpen={() => setSelectedId(e.id)} />
        ))}
      </div>
    </TabFade>
  );
}

function EventCard({ event: e, onOpen }: { event: EventBooking; onOpen: () => void }) {
  const staff = useStore((s) => s.staff);
  const spaces = useStore((s) => s.spaces);
  const space = spaces.find((s) => s.id === e.space);
  const team = e.staffIds.map((id) => staff.find((s) => s.id === id)).filter(Boolean);
  const paidPct = e.contractValue ? (e.amountPaid / e.contractValue) * 100 : 0;
  const resReady = e.resources.filter((r) => r.status === "confirmed").length;
  const a = ACCENTS[e.accent] ?? ACCENTS.wine;

  return (
    <button onClick={onOpen} className="group text-left">
      <Card className="h-full transition hover:-translate-y-1 hover:shadow-lg">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div
              className="flex h-12 w-12 flex-col items-center justify-center rounded-xl text-cream"
              style={{ backgroundColor: a.solid }}
            >
              <span className="text-[0.58rem] font-bold uppercase leading-none">{formatDate(e.date).split(" ")[0]}</span>
              <span className="font-display text-lg leading-none">{Number(e.date.slice(8, 10))}</span>
            </div>
            <div>
              <div className="font-display text-lg leading-tight text-ink">{e.title}</div>
              <div className="text-xs text-cocoa/60">{e.eventType}</div>
            </div>
          </div>
          <Pill status={e.status} dot>{e.status}</Pill>
        </div>

        <div className="mt-4 space-y-1.5 text-sm text-cocoa/75">
          <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-stone" /> {space?.name}</div>
          <div className="flex items-center gap-2"><Users className="h-4 w-4 text-stone" /> {e.guestCount} guests</div>
          <div className="flex items-center gap-2"><Clock className="h-4 w-4 text-stone" /> {formatTime(e.startTime)}–{formatTime(e.endTime)}</div>
        </div>

        <div className="mt-4">
          <div className="mb-1 flex justify-between text-xs">
            <span className="text-cocoa/60">{currency(e.amountPaid)} of {currency(e.contractValue)}</span>
            <span className="font-semibold text-vine">{Math.round(paidPct)}% paid</span>
          </div>
          <Progress value={paidPct} accent="vine" />
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-sand/60 pt-3">
          <div className="flex -space-x-2">
            {team.slice(0, 5).map((s) => (
              <Avatar key={s!.id} name={s!.name} hue={s!.hue} size={26} className="ring-2 ring-bone" />
            ))}
            {team.length === 0 && <span className="text-xs text-stone">No staff yet</span>}
          </div>
          <span className="flex items-center gap-1 text-xs font-medium text-cocoa/60">
            <Check className="h-3.5 w-3.5 text-vine" /> {resReady}/{e.resources.length} resources
          </span>
        </div>
      </Card>
    </button>
  );
}

function EventDetail({ event: e, onBack }: { event: EventBooking; onBack: () => void }) {
  const { staff, spaces, vendors, setResourceStatus, setResourceVendor, toggleResourceStaff, toggleChecklist, addChecklistItem, toggleEventStaff, setEventStatus } =
    useStore();
  const space = spaces.find((s) => s.id === e.space);
  const [newTask, setNewTask] = useState("");
  const [pickerOpen, setPickerOpen] = useState<string | null>(null);
  const balance = e.contractValue - e.amountPaid;
  const doneTasks = e.checklist.filter((c) => c.done).length;

  const STATUSES: BookingStatus[] = ["tentative", "confirmed", "completed", "cancelled"];

  return (
    <TabFade k={`event-${e.id}`}>
      <button onClick={onBack} className="mb-4 flex items-center gap-1 text-sm font-semibold text-wine hover:underline">
        <ChevronLeft className="h-4 w-4" /> All events
      </button>

      {/* Header */}
      <Card className="mb-5" pad={false}>
        <div
          className="rounded-t-2xl px-6 py-5 text-cream"
          style={{ backgroundImage: `linear-gradient(135deg, ${(ACCENTS[e.accent] ?? ACCENTS.wine).from}, ${(ACCENTS[e.accent] ?? ACCENTS.wine).to})` }}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-sm text-cream/80">{e.eventType}</div>
              <h1 className="font-display text-3xl">{e.title}</h1>
              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-cream/85">
                <span className="flex items-center gap-1.5"><CalendarHeart className="h-4 w-4" /> {formatDate(e.date, { long: true, weekday: true })}</span>
                <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {formatTime(e.startTime)}–{formatTime(e.endTime)}</span>
                <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {space?.name}</span>
                <span className="flex items-center gap-1.5"><Users className="h-4 w-4" /> {e.guestCount} guests</span>
              </div>
            </div>
            <select
              value={e.status}
              onChange={(ev) => setEventStatus(e.id, ev.target.value as BookingStatus)}
              className="rounded-lg border border-cream/30 bg-white/10 px-3 py-1.5 text-sm font-semibold text-cream outline-none backdrop-blur [&>option]:text-ink"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Financials */}
        <div className="grid grid-cols-2 gap-px bg-sand/60 md:grid-cols-4">
          {[
            { label: "Contract", value: currency(e.contractValue) },
            { label: "Deposit", value: currency(e.deposit) },
            { label: "Paid", value: currency(e.amountPaid) },
            { label: "Balance", value: currency(balance), accent: balance > 0 ? "ember" : "vine" },
          ].map((f) => (
            <div key={f.label} className="bg-bone px-5 py-4">
              <div className="text-[0.65rem] uppercase tracking-widest text-cocoa/55">{f.label}</div>
              <div className={cn("font-display text-xl", f.accent === "ember" ? "text-ember" : f.accent === "vine" ? "text-vine" : "text-ink")}>
                {f.value}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Resources */}
        <div className="lg:col-span-2">
          <Card>
            <h2 className="mb-1 font-display text-xl text-ink">Event resources</h2>
            <p className="mb-4 text-sm text-cocoa/60">Assign the teams and vendors this event needs.</p>
            <div className="space-y-2.5">
              {e.resources.map((r) => {
                const meta = CATEGORY_META[r.category];
                const Icon = meta.icon;
                const ma = ACCENTS[meta.accent] ?? ACCENTS.wine;
                const matchVendors = vendors.filter((v) => v.category === r.category);
                const assigned = r.staffIds.map((id) => staff.find((s) => s.id === id)).filter(Boolean);
                return (
                  <div key={r.id} className="rounded-xl border border-sand/70 bg-linen/30 p-3">
                    <div className="flex items-start gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg" style={{ backgroundColor: `color-mix(in oklab, ${ma.solid} 16%, transparent)`, color: ma.solid }}>
                        <Icon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[0.68rem] font-bold uppercase tracking-wide text-cocoa/55">{r.category}</span>
                          {r.cost > 0 && <span className="text-sm font-semibold text-ink">{currency(r.cost)}</span>}
                        </div>
                        <div className="font-medium text-ink">{r.label}</div>

                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          {/* status cycle */}
                          <button
                            onClick={() => {
                              const next = RES_CYCLE[(RES_CYCLE.indexOf(r.status) + 1) % RES_CYCLE.length];
                              setResourceStatus(e.id, r.id, next);
                            }}
                            title="Click to advance status"
                          >
                            <Pill status={r.status} dot className="cursor-pointer hover:brightness-95">{r.status}</Pill>
                          </button>

                          {/* vendor */}
                          {matchVendors.length > 0 && (
                            <select
                              value={r.vendor ?? ""}
                              onChange={(ev) => setResourceVendor(e.id, r.id, ev.target.value)}
                              className="rounded-md border border-sand bg-bone px-2 py-1 text-xs outline-none focus:border-wine"
                            >
                              <option value="">Pick vendor…</option>
                              <option value="In-house">In-house</option>
                              {matchVendors.map((v) => (
                                <option key={v.id} value={v.name}>{v.name}</option>
                              ))}
                            </select>
                          )}

                          {/* staff */}
                          <div className="relative flex items-center gap-1">
                            {assigned.map((s) => (
                              <Avatar key={s!.id} name={s!.name} hue={s!.hue} size={24} />
                            ))}
                            <button
                              onClick={() => setPickerOpen(pickerOpen === r.id ? null : r.id)}
                              className="grid h-6 w-6 place-items-center rounded-full border border-dashed border-stone text-stone transition hover:border-wine hover:text-wine"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                            {pickerOpen === r.id && (
                              <StaffPopover
                                assignedIds={r.staffIds}
                                onToggle={(sid) => toggleResourceStaff(e.id, r.id, sid)}
                                onClose={() => setPickerOpen(null)}
                              />
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Right column: checklist + staff + notes */}
        <div className="space-y-5">
          {/* Checklist */}
          <Card>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-xl text-ink"><ListChecks className="h-5 w-5 text-vine" /> Checklist</h2>
              <span className="text-xs font-semibold text-cocoa/60">{doneTasks}/{e.checklist.length}</span>
            </div>
            <div className="space-y-1.5">
              {e.checklist.map((c) => (
                <button
                  key={c.id}
                  onClick={() => toggleChecklist(e.id, c.id)}
                  className="flex w-full items-center gap-2.5 rounded-lg px-1.5 py-1.5 text-left text-sm transition hover:bg-sand/30"
                >
                  <span className={cn("grid h-5 w-5 shrink-0 place-items-center rounded-md border transition", c.done ? "border-vine bg-vine text-cream" : "border-stone")}>
                    {c.done && <Check className="h-3.5 w-3.5" />}
                  </span>
                  <span className={cn(c.done ? "text-cocoa/45 line-through" : "text-ink")}>{c.text}</span>
                </button>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <input
                value={newTask}
                onChange={(ev) => setNewTask(ev.target.value)}
                onKeyDown={(ev) => {
                  if (ev.key === "Enter" && newTask.trim()) {
                    addChecklistItem(e.id, newTask.trim());
                    setNewTask("");
                  }
                }}
                placeholder="Add a task…"
                className="flex-1 rounded-lg border border-sand bg-bone px-3 py-1.5 text-sm outline-none focus:border-wine"
              />
              <button
                onClick={() => {
                  if (newTask.trim()) {
                    addChecklistItem(e.id, newTask.trim());
                    setNewTask("");
                  }
                }}
                className="grid h-9 w-9 place-items-center rounded-lg bg-wine text-cream transition hover:bg-wine-deep"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </Card>

          {/* Staff on event */}
          <Card>
            <h2 className="mb-3 flex items-center gap-2 font-display text-xl text-ink"><Users className="h-5 w-5 text-clay" /> Event team</h2>
            <div className="flex flex-wrap gap-1.5">
              {staff.filter((s) => s.role !== "Owner").map((s) => {
                const on = e.staffIds.includes(s.id);
                return (
                  <button
                    key={s.id}
                    onClick={() => toggleEventStaff(e.id, s.id)}
                    className={cn(
                      "flex items-center gap-1.5 rounded-full border py-1 pl-1 pr-2.5 text-xs font-medium transition",
                      on ? "border-wine bg-wine/10 text-ink" : "border-sand bg-bone text-cocoa/60 hover:bg-sand/40",
                    )}
                  >
                    <Avatar name={s.name} hue={s.hue} size={22} className={cn(!on && "opacity-50 grayscale")} />
                    {s.name.split(" ")[0]}
                  </button>
                );
              })}
            </div>
          </Card>

          {e.notes && (
            <Card>
              <h2 className="mb-2 font-display text-lg text-ink">Notes</h2>
              <p className="text-sm leading-relaxed text-espresso/80">{e.notes}</p>
            </Card>
          )}
        </div>
      </div>
    </TabFade>
  );
}

function StaffPopover({
  assignedIds,
  onToggle,
  onClose,
}: {
  assignedIds: string[];
  onToggle: (id: string) => void;
  onClose: () => void;
}) {
  const staff = useStore((s) => s.staff);
  return (
    <>
      <div className="fixed inset-0 z-30" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: 6, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="absolute left-0 top-8 z-40 max-h-64 w-56 overflow-y-auto rounded-xl border border-sand bg-bone p-1.5 shadow-xl"
      >
        {staff.filter((s) => s.role !== "Owner").map((s) => {
          const on = assignedIds.includes(s.id);
          return (
            <button
              key={s.id}
              onClick={() => onToggle(s.id)}
              className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition hover:bg-sand/40"
            >
              <Avatar name={s.name} hue={s.hue} size={24} />
              <span className="flex-1 truncate text-ink">{s.name}</span>
              {on && <Check className="h-4 w-4 text-vine" />}
            </button>
          );
        })}
      </motion.div>
    </>
  );
}

import { useMemo, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import {
  Users,
  CalendarClock,
  CalendarPlus,
  Clock,
  Mail,
  Phone,
  DollarSign,
  Trash2,
  Plus,
  CalendarDays,
  Sparkles,
  CircleDot,
} from "lucide-react";
import { useStore } from "@/lib/store";
import type { Staff, Shift } from "@/lib/types";
import { TODAY, TODAY_ISO } from "@/lib/clock";
import { currency, formatDate, formatTime, toISO } from "@/lib/format";
import { Card, Pill, Avatar, StatCard, SectionTitle, EmptyState, TabFade } from "@/components/dashboard/kit";
import { cn, ACCENTS } from "@/lib/cn";

// Hours between two HH:mm marks (same-day; clamped at 0).
function shiftHours(start: string, end: string) {
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  return Math.max(0, eh + em / 60 - (sh + sm / 60));
}

// Sun-first week window [start, end) that contains TODAY.
function thisWeekRange() {
  const start = new Date(TODAY);
  start.setDate(TODAY.getDate() - TODAY.getDay());
  const end = new Date(start);
  end.setDate(start.getDate() + 7);
  return { startISO: toISO(start), endISO: toISO(end) };
}

export function StaffView() {
  const staff = useStore((s) => s.staff);
  const shifts = useStore((s) => s.shifts);
  const events = useStore((s) => s.events);
  const addShift = useStore((s) => s.addShift);
  const removeShift = useStore((s) => s.removeShift);

  // Default to the first non-owner staff member.
  const firstSelectable = useMemo(
    () => staff.find((s) => s.role !== "Owner") ?? staff[0],
    [staff],
  );
  const [selectedId, setSelectedId] = useState<string>(firstSelectable?.id ?? "");
  const selected = staff.find((s) => s.id === selectedId) ?? firstSelectable ?? null;

  // Upcoming-shift count per staff (date >= today).
  const upcomingByStaff = useMemo(() => {
    const m = new Map<string, number>();
    for (const sh of shifts) {
      if (sh.date >= TODAY_ISO) m.set(sh.staffId, (m.get(sh.staffId) ?? 0) + 1);
    }
    return m;
  }, [shifts]);

  // Top stats.
  const stats = useMemo(() => {
    const upcoming = shifts.filter((sh) => sh.date >= TODAY_ISO);
    const { startISO, endISO } = thisWeekRange();
    const weekHours = shifts
      .filter((sh) => sh.date >= startISO && sh.date < endISO)
      .reduce((sum, sh) => sum + shiftHours(sh.start, sh.end), 0);
    return {
      totalStaff: staff.length,
      activeStaff: staff.filter((s) => s.active).length,
      upcomingShifts: upcoming.length,
      weekHours: Math.round(weekHours),
    };
  }, [shifts, staff]);

  return (
    <TabFade k="staff">
      <SectionTitle
        title="Staff & Scheduling"
        subtitle="Manage your team and set the schedule for upcoming events."
        icon={Users}
      />

      {/* Stat row */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Team Members"
          value={stats.totalStaff}
          icon={Users}
          accent="wine"
          hint={`${stats.activeStaff} active`}
        />
        <StatCard
          label="Upcoming Shifts"
          value={stats.upcomingShifts}
          icon={CalendarClock}
          accent="clay"
          hint="scheduled & ahead"
        />
        <StatCard
          label="Labor · This Week"
          value={`${stats.weekHours}h`}
          icon={Clock}
          accent="vine"
          hint="across all staff"
        />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,20rem)_1fr]">
        {/* Roster */}
        <Card pad={false} className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-sand/60 px-4 py-3">
            <h2 className="font-display text-lg text-ink">The Team</h2>
            <span className="text-xs font-semibold text-cocoa/55">{staff.length} people</span>
          </div>
          <div className="max-h-[34rem] overflow-y-auto p-2">
            {staff.map((s) => (
              <RosterRow
                key={s.id}
                staff={s}
                selected={s.id === selected?.id}
                upcoming={upcomingByStaff.get(s.id) ?? 0}
                onSelect={() => setSelectedId(s.id)}
              />
            ))}
          </div>
        </Card>

        {/* Detail */}
        {selected ? (
          <StaffDetail
            key={selected.id}
            staff={selected}
            shifts={shifts}
            events={events}
            addShift={addShift}
            removeShift={removeShift}
          />
        ) : (
          <EmptyState icon={Users} title="No staff selected" hint="Pick a team member from the roster." />
        )}
      </div>
    </TabFade>
  );
}

function RosterRow({
  staff: s,
  selected,
  upcoming,
  onSelect,
}: {
  staff: Staff;
  selected: boolean;
  upcoming: number;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl border px-2.5 py-2.5 text-left transition",
        selected
          ? "border-wine/40 bg-wine/[0.06] shadow-[0_1px_0_rgba(111,38,64,0.04)]"
          : "border-transparent hover:border-sand hover:bg-sand/30",
      )}
    >
      <div className="relative">
        <Avatar name={s.name} hue={s.hue} size={40} />
        <span
          className={cn(
            "absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-bone",
            s.active ? "bg-vine" : "bg-stone",
          )}
          title={s.active ? "Active" : "Inactive"}
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate font-semibold text-ink">{s.name}</div>
        <div className="truncate text-xs text-cocoa/60">{s.role}</div>
        <div className="mt-1 flex flex-wrap gap-1">
          {s.skills.slice(0, 2).map((skill) => (
            <span
              key={skill}
              className="rounded-full bg-linen px-2 py-0.5 text-[0.65rem] font-medium text-cocoa/70"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-0.5">
        <span
          className={cn(
            "font-display text-lg leading-none",
            upcoming > 0 ? "text-wine" : "text-stone",
          )}
        >
          {upcoming}
        </span>
        <span className="text-[0.6rem] uppercase tracking-wide text-cocoa/50">shifts</span>
      </div>
    </button>
  );
}

function StaffDetail({
  staff: s,
  shifts,
  events,
  addShift,
  removeShift,
}: {
  staff: Staff;
  shifts: Shift[];
  events: ReturnType<typeof useStore.getState>["events"];
  addShift: (shift: Omit<Shift, "id">) => void;
  removeShift: (id: string) => void;
}) {
  const a = ACCENTS.wine;

  const upcoming = useMemo(
    () =>
      shifts
        .filter((sh) => sh.staffId === s.id && sh.date >= TODAY_ISO)
        .sort((x, y) => (x.date === y.date ? x.start.localeCompare(y.start) : x.date.localeCompare(y.date))),
    [shifts, s.id],
  );

  const eventById = useMemo(() => new Map(events.map((e) => [e.id, e])), [events]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <Card pad={false} className="overflow-hidden">
        <div
          className="flex flex-wrap items-center gap-4 px-6 py-5 text-cream"
          style={{ backgroundImage: `linear-gradient(135deg, ${a.from}, ${a.to})` }}
        >
          <Avatar name={s.name} hue={s.hue} size={60} className="ring-2 ring-cream/30" />
          <div className="min-w-0">
            <h2 className="font-display text-2xl leading-tight">{s.name}</h2>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-cream/85">
              <span>{s.role}</span>
              <span className="inline-flex items-center gap-1">
                <CircleDot className={cn("h-3.5 w-3.5", s.active ? "text-sage" : "text-cream/50")} />
                {s.active ? "Active" : "Inactive"}
              </span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-px bg-sand/60 sm:grid-cols-3">
          <DetailField icon={Mail} label="Email" value={s.email} />
          <DetailField icon={Phone} label="Phone" value={s.phone} />
          <DetailField
            icon={DollarSign}
            label="Pay Rate"
            value={s.payRate > 0 ? `${currency(s.payRate)}/hr` : "Salaried"}
          />
        </div>
        {s.skills.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 bg-bone px-6 py-3.5">
            <Sparkles className="h-4 w-4 text-gold" />
            {s.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-full border border-sand bg-linen/60 px-2.5 py-1 text-xs font-medium text-cocoa/75"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </Card>

      {/* Upcoming shifts */}
      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 font-display text-xl text-ink">
            <CalendarClock className="h-5 w-5 text-clay" /> Upcoming shifts
          </h3>
          <span className="text-xs font-semibold text-cocoa/55">
            {upcoming.length} scheduled
          </span>
        </div>

        {upcoming.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="No upcoming shifts"
            hint={`Add one below to get ${s.name.split(" ")[0]} on the schedule.`}
          />
        ) : (
          <div className="space-y-2">
            {upcoming.map((sh) => {
              const ev = sh.eventId ? eventById.get(sh.eventId) : undefined;
              return (
                <motion.div
                  key={sh.id}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 rounded-xl border border-sand/70 bg-linen/30 p-3"
                >
                  <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-bone text-ink ring-1 ring-sand">
                    <span className="text-[0.58rem] font-bold uppercase leading-none text-cocoa/60">
                      {formatDate(sh.date, { weekday: true }).split(",")[0]}
                    </span>
                    <span className="font-display text-lg leading-none">{Number(sh.date.slice(8, 10))}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-semibold text-ink">{sh.role}</span>
                      <Pill status={sh.status} dot className="text-[0.65rem]">
                        {sh.status}
                      </Pill>
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-cocoa/65">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3.5 w-3.5 text-stone" />
                        {formatDate(sh.date)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-stone" />
                        {formatTime(sh.start)}–{formatTime(sh.end)}
                      </span>
                    </div>
                    {ev && (
                      <div className="mt-1 inline-flex max-w-full items-center gap-1.5 truncate text-xs text-cocoa/55">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: (ACCENTS[ev.accent] ?? ACCENTS.wine).solid }}
                        />
                        <span className="truncate">{ev.title}</span>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => removeShift(sh.id)}
                    aria-label="Remove shift"
                    title="Remove shift"
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-sand text-cocoa/60 transition hover:border-ember/50 hover:bg-ember/10 hover:text-ember"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </motion.div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Add a shift */}
      <AddShiftForm staff={s} events={events} addShift={addShift} />
    </div>
  );
}

function DetailField({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Mail;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 bg-bone px-5 py-3.5">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-sand/40 text-cocoa/70">
        <Icon className="h-[18px] w-[18px]" />
      </span>
      <div className="min-w-0">
        <div className="text-[0.62rem] uppercase tracking-widest text-cocoa/50">{label}</div>
        <div className="truncate text-sm font-medium text-ink">{value}</div>
      </div>
    </div>
  );
}

function AddShiftForm({
  staff: s,
  events,
  addShift,
}: {
  staff: Staff;
  events: ReturnType<typeof useStore.getState>["events"];
  addShift: (shift: Omit<Shift, "id">) => void;
}) {
  const [date, setDate] = useState(TODAY_ISO);
  const [start, setStart] = useState("16:00");
  const [end, setEnd] = useState("22:00");
  const [role, setRole] = useState<string>(s.role);
  const [eventId, setEventId] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);

  // Upcoming events make the most natural shift targets; sorted soonest-first.
  const eventOptions = useMemo(
    () => [...events].sort((a, b) => a.date.localeCompare(b.date)),
    [events],
  );

  const valid =
    date.trim() !== "" && start.trim() !== "" && end.trim() !== "" && role.trim() !== "" && end > start;

  function submit() {
    if (!date.trim() || !start.trim() || !end.trim() || !role.trim()) {
      setError("Date, time, and role are required.");
      return;
    }
    if (end <= start) {
      setError("End time must be after start time.");
      return;
    }
    addShift({
      staffId: s.id,
      date,
      start,
      end,
      role: role.trim(),
      eventId: eventId || undefined,
      status: "scheduled",
    });
    setError(null);
    setEventId("");
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  }

  const inputCls =
    "w-full rounded-lg border border-sand bg-bone px-3 py-2 text-sm text-ink outline-none transition focus:border-wine";

  // When the picked event has a known date, prefill the date field to match.
  function pickEvent(id: string) {
    setEventId(id);
    const ev = events.find((e) => e.id === id);
    if (ev) {
      setDate(ev.date);
      setStart(ev.startTime);
      setEnd(ev.endTime);
    }
  }

  return (
    <Card>
      <h3 className="mb-1 flex items-center gap-2 font-display text-xl text-ink">
        <CalendarPlus className="h-5 w-5 text-vine" /> Add a shift
      </h3>
      <p className="mb-4 text-sm text-cocoa/60">
        Schedule {s.name.split(" ")[0]} for an event or a standalone shift.
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Date">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={inputCls}
          />
        </Field>

        <Field label="Role">
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g. Lead Server"
            className={inputCls}
          />
        </Field>

        <Field label="Start">
          <input
            type="time"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className={inputCls}
          />
        </Field>

        <Field label="End">
          <input
            type="time"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            className={inputCls}
          />
        </Field>

        <Field label="Link to event (optional)" className="sm:col-span-2">
          <select value={eventId} onChange={(e) => pickEvent(e.target.value)} className={inputCls}>
            <option value="">No linked event — standalone shift</option>
            {eventOptions.map((e) => (
              <option key={e.id} value={e.id}>
                {formatDate(e.date)} · {e.title}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p
          className={cn(
            "text-sm",
            error ? "text-ember" : justAdded ? "text-vine" : "text-cocoa/50",
          )}
        >
          {error
            ? error
            : justAdded
              ? "Shift added to the schedule."
              : start && end && end > start
                ? `${shiftHours(start, end)} hr shift`
                : "Set the shift details above."}
        </p>
        <button
          onClick={submit}
          disabled={!valid}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition",
            valid
              ? "bg-wine text-cream hover:brightness-110"
              : "cursor-not-allowed bg-sand text-cocoa/40",
          )}
        >
          <Plus className="h-4 w-4" /> Add shift
        </button>
      </div>
    </Card>
  );
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1 block text-[0.68rem] font-semibold uppercase tracking-widest text-cocoa/55">
        {label}
      </span>
      {children}
    </label>
  );
}

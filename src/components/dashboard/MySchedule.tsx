import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  CalendarDays,
  Clock,
  CalendarClock,
  Hourglass,
  MapPin,
  Sparkles,
  History,
  ChevronDown,
  CalendarOff,
} from "lucide-react";
import { useStore } from "@/lib/store";
import type { EventBooking, Shift } from "@/lib/types";
import { TODAY, TODAY_ISO } from "@/lib/clock";
import {
  formatDate,
  formatTime,
  relativeFromNow,
  weekdayLabels,
  monthMatrix,
  monthName,
} from "@/lib/format";
import { Card, Pill, StatCard, Avatar, SectionTitle, EmptyState, TabFade } from "@/components/dashboard/kit";
import { cn, ACCENTS } from "@/lib/cn";

// Neutral accent used when a shift isn't tied to a specific event.
const NEUTRAL_ACCENT = "sage";

// Hours between two "HH:mm" strings (handles fractional minutes).
function shiftHours(start: string, end: string): number {
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  return Math.max(0, (eh * 60 + em - (sh * 60 + sm)) / 60);
}

// Trim trailing ".0" so 8 → "8" but 6.5 → "6.5".
const prettyHours = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

interface DayGroup {
  iso: string;
  shifts: Shift[];
}

function groupByDate(shifts: Shift[]): DayGroup[] {
  const map = new Map<string, Shift[]>();
  for (const s of shifts) {
    const bucket = map.get(s.date);
    if (bucket) bucket.push(s);
    else map.set(s.date, [s]);
  }
  return [...map.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([iso, group]) => ({
      iso,
      shifts: group.sort((a, b) => a.start.localeCompare(b.start)),
    }));
}

export function MySchedule() {
  const staff = useStore((s) => s.staff);
  const shifts = useStore((s) => s.shifts);
  const events = useStore((s) => s.events);
  const currentStaffId = useStore((s) => s.currentStaffId);

  const me = staff.find((s) => s.id === currentStaffId);

  // Fast lookup of the event behind a shift.
  const eventById = useMemo(() => {
    const m = new Map<string, EventBooking>();
    for (const e of events) m.set(e.id, e);
    return m;
  }, [events]);

  const accentFor = (shift: Shift): string => {
    const evt = shift.eventId ? eventById.get(shift.eventId) : undefined;
    return evt?.accent ?? NEUTRAL_ACCENT;
  };

  const { mine, upcoming, past, hours, nextShift } = useMemo(() => {
    const mineAll = shifts
      .filter((s) => s.staffId === currentStaffId)
      .sort((a, b) => (a.date === b.date ? a.start.localeCompare(b.start) : a.date.localeCompare(b.date)));

    const up = mineAll.filter((s) => s.date >= TODAY_ISO);
    const pa = mineAll.filter((s) => s.date < TODAY_ISO).reverse(); // most recent first
    const hrs = up.reduce((sum, s) => sum + shiftHours(s.start, s.end), 0);
    return { mine: mineAll, upcoming: up, past: pa, hours: hrs, nextShift: up[0] ?? null };
  }, [shifts, currentStaffId]);

  const upcomingGroups = useMemo(() => groupByDate(upcoming), [upcoming]);

  // Days in TODAY's month that hold one of my shifts (for the mini-calendar dots).
  const myShiftDays = useMemo(() => new Set(mine.map((s) => s.date)), [mine]);
  const calendarCells = useMemo(
    () => monthMatrix(TODAY.getFullYear(), TODAY.getMonth(), TODAY),
    [],
  );

  const [showPast, setShowPast] = useState(false);

  if (!me) {
    return (
      <TabFade k="my-schedule">
        <SectionTitle title="My Schedule" subtitle="Your shifts at the venue" icon={CalendarDays} />
        <EmptyState icon={CalendarOff} title="No staff member signed in" hint="Pick a team member to view their schedule." />
      </TabFade>
    );
  }

  const firstName = me.name.split(" ")[0];

  return (
    <TabFade k="my-schedule">
      <SectionTitle
        title="My Schedule"
        subtitle="Your shifts, hours, and what's coming up next"
        icon={CalendarDays}
      />

      {/* Friendly greeting */}
      <div className="mb-6 flex items-center gap-4">
        <Avatar name={me.name} hue={me.hue} size={56} className="shadow-soft" />
        <div className="min-w-0">
          <p className="font-script text-3xl leading-tight text-clay">Hi, {firstName}</p>
          <p className="text-sm text-cocoa/75">
            You're on as <span className="font-semibold text-ink">{me.role}</span>
          </p>
        </div>
      </div>

      {mine.length === 0 ? (
        <EmptyState
          icon={CalendarOff}
          title="No shifts scheduled yet"
          hint="When you're assigned to an event or prep day, it'll show up here."
        />
      ) : (
        <>
          {/* Stat row */}
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Upcoming Shifts"
              value={upcoming.length}
              icon={CalendarClock}
              accent="wine"
              hint={upcoming.length === 0 ? "All caught up" : "scheduled & confirmed"}
            />
            <StatCard
              label="Hours Scheduled"
              value={prettyHours(hours)}
              icon={Hourglass}
              accent="gold"
              hint="across upcoming shifts"
            />
            <StatCard
              label="Next Shift"
              value={nextShift ? relativeFromNow(`${nextShift.date}T${nextShift.start}`, TODAY) : "—"}
              icon={Sparkles}
              accent="sage"
              hint={nextShift ? formatDate(nextShift.date, { weekday: true }) : "Nothing on the books"}
            />
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-3">
            {/* Agenda */}
            <div className="lg:col-span-2">
              <Card pad={false}>
                <div className="flex items-center gap-2 px-5 py-4">
                  <CalendarDays className="h-5 w-5 text-wine" />
                  <h2 className="font-display text-xl text-ink">Upcoming agenda</h2>
                </div>

                {upcomingGroups.length === 0 ? (
                  <div className="px-5 pb-5">
                    <EmptyState
                      icon={CalendarClock}
                      title="No upcoming shifts"
                      hint="Your schedule is clear from here on out."
                    />
                  </div>
                ) : (
                  <div className="divide-y divide-sand/60">
                    {upcomingGroups.map((group) => (
                      <DayBlock
                        key={group.iso}
                        group={group}
                        eventById={eventById}
                        accentFor={accentFor}
                      />
                    ))}
                  </div>
                )}
              </Card>

              {/* Earlier (past) shifts — collapsed by default */}
              {past.length > 0 && (
                <Card className="mt-5" pad={false}>
                  <button
                    onClick={() => setShowPast((v) => !v)}
                    className="flex w-full items-center justify-between px-5 py-4 text-left transition hover:bg-sand/30"
                  >
                    <span className="flex items-center gap-2">
                      <History className="h-5 w-5 text-stone" />
                      <span className="font-display text-xl text-ink">Earlier</span>
                      <span className="text-sm text-cocoa/55">
                        {past.length} past shift{past.length === 1 ? "" : "s"}
                      </span>
                    </span>
                    <ChevronDown
                      className={cn("h-5 w-5 text-stone transition-transform", showPast && "rotate-180")}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {showPast && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="divide-y divide-sand/50 border-t border-sand/60 opacity-70">
                          {past.map((s) => (
                            <ShiftRow
                              key={s.id}
                              shift={s}
                              event={s.eventId ? eventById.get(s.eventId) : undefined}
                              accent={accentFor(s)}
                              showDate
                              muted
                            />
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Card>
              )}
            </div>

            {/* Mini month calendar */}
            <div>
              <Card>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-display text-xl text-ink">
                    {monthName(TODAY.getMonth())} {TODAY.getFullYear()}
                  </h2>
                  <span className="flex items-center gap-1.5 text-xs text-cocoa/60">
                    <span className="h-1.5 w-1.5 rounded-full bg-wine" /> my shifts
                  </span>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center">
                  {weekdayLabels.map((d) => (
                    <div key={d} className="pb-1 text-[0.65rem] font-semibold uppercase tracking-wide text-cocoa/45">
                      {d[0]}
                    </div>
                  ))}
                  {calendarCells.map((cell) => {
                    const has = myShiftDays.has(cell.iso);
                    return (
                      <div
                        key={cell.iso}
                        className={cn(
                          "relative flex aspect-square items-center justify-center rounded-lg text-sm",
                          !cell.inMonth && "text-stone/40",
                          cell.inMonth && !has && "text-cocoa/70",
                          cell.isToday && "ring-1 ring-wine/40",
                          has && cell.inMonth && "bg-wine/10 font-semibold text-wine",
                        )}
                      >
                        {cell.date.getDate()}
                        {has && (
                          <span
                            className={cn(
                              "absolute bottom-1 h-1 w-1 rounded-full",
                              cell.inMonth ? "bg-wine" : "bg-stone",
                            )}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>

                <p className="mt-4 border-t border-sand/60 pt-3 text-xs leading-relaxed text-cocoa/55">
                  Dots mark days you're scheduled this month. Tap into Events for the full run-of-show.
                </p>
              </Card>
            </div>
          </div>
        </>
      )}
    </TabFade>
  );
}

function DayBlock({
  group,
  eventById,
  accentFor,
}: {
  group: DayGroup;
  eventById: Map<string, EventBooking>;
  accentFor: (s: Shift) => string;
}) {
  const isToday = group.iso === TODAY_ISO;
  const dayHours = group.shifts.reduce((sum, s) => sum + shiftHours(s.start, s.end), 0);

  return (
    <div>
      <div className="flex items-center justify-between bg-linen/40 px-5 py-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-ink">{formatDate(group.iso, { weekday: true })}</span>
          {isToday && (
            <span className="rounded-full bg-wine px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wide text-cream">
              Today
            </span>
          )}
        </div>
        <span className="text-xs text-cocoa/55">
          {relativeFromNow(group.iso, TODAY)} · {prettyHours(dayHours)}h
        </span>
      </div>
      <div className="divide-y divide-sand/50">
        {group.shifts.map((s) => (
          <ShiftRow
            key={s.id}
            shift={s}
            event={s.eventId ? eventById.get(s.eventId) : undefined}
            accent={accentFor(s)}
          />
        ))}
      </div>
    </div>
  );
}

function ShiftRow({
  shift,
  event,
  accent,
  showDate = false,
  muted = false,
}: {
  shift: Shift;
  event?: EventBooking;
  accent: string;
  showDate?: boolean;
  muted?: boolean;
}) {
  const a = ACCENTS[accent] ?? ACCENTS.sage;
  const hrs = shiftHours(shift.start, shift.end);

  return (
    <div className="flex items-stretch gap-3 px-5 py-3.5">
      {/* Accent stripe (colored by linked event) */}
      <span className="w-1 shrink-0 rounded-full" style={{ backgroundColor: a.solid }} aria-hidden />

      {/* Time block */}
      <div className="w-24 shrink-0">
        <div className={cn("font-display text-base leading-tight", muted ? "text-cocoa/70" : "text-ink")}>
          {formatTime(shift.start)}
        </div>
        <div className="text-xs text-cocoa/55">to {formatTime(shift.end)}</div>
        {showDate && <div className="mt-0.5 text-[0.65rem] text-cocoa/45">{formatDate(shift.date)}</div>}
      </div>

      {/* Details */}
      <div className="min-w-0 flex-1">
        <div className={cn("truncate font-semibold", muted ? "text-cocoa/75" : "text-ink")}>{shift.role}</div>
        {event ? (
          <div className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-cocoa/65">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-stone" />
            <span className="truncate">{event.title}</span>
          </div>
        ) : (
          <div className="mt-0.5 flex items-center gap-1.5 text-sm text-cocoa/50">
            <Clock className="h-3.5 w-3.5 shrink-0 text-stone" />
            <span>{prettyHours(hrs)}h shift</span>
          </div>
        )}
      </div>

      {/* Status */}
      <div className="flex shrink-0 items-center">
        <Pill status={shift.status} dot>
          {shift.status}
        </Pill>
      </div>
    </div>
  );
}

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Users,
  CalendarRange,
  CalendarOff,
} from "lucide-react";
import { useStore } from "@/lib/store";
import type { EventBooking } from "@/lib/types";
import { TODAY, TODAY_ISO } from "@/lib/clock";
import {
  monthMatrix,
  weekdayLabels,
  monthName,
  parseISO,
  formatTime,
  formatDate,
} from "@/lib/format";
import { Card, Pill, SectionTitle, IconButton, TabFade } from "@/components/dashboard/kit";
import { cn, ACCENTS } from "@/lib/cn";

// Navigable window: a couple months back through ~18 months forward of TODAY.
const TODAY_MONTH_INDEX = TODAY.getFullYear() * 12 + TODAY.getMonth();
const MIN_INDEX = TODAY_MONTH_INDEX - 2;
const MAX_INDEX = TODAY_MONTH_INDEX + 18;

// The four booking statuses, surfaced as a calendar legend.
const STATUS_LEGEND: { status: string; label: string }[] = [
  { status: "confirmed", label: "Confirmed" },
  { status: "tentative", label: "Tentative" },
  { status: "completed", label: "Completed" },
  { status: "cancelled", label: "Cancelled" },
];

export function CalendarView() {
  const events = useStore((s) => s.events);
  const spaces = useStore((s) => s.spaces);

  // Calendar viewport, expressed as an absolute month index for easy clamping.
  const [monthIndex, setMonthIndex] = useState(TODAY_MONTH_INDEX);
  const [selectedISO, setSelectedISO] = useState<string>(TODAY_ISO);

  const year = Math.floor(monthIndex / 12);
  const month = monthIndex % 12;

  // Group events by their ISO date once — every cell just does a map lookup.
  const eventsByDay = useMemo(() => {
    const map = new Map<string, EventBooking[]>();
    for (const e of events) {
      const list = map.get(e.date);
      if (list) list.push(e);
      else map.set(e.date, [e]);
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.startTime.localeCompare(b.startTime));
    }
    return map;
  }, [events]);

  const cells = useMemo(() => monthMatrix(year, month, TODAY), [year, month]);

  // Count of events whose date falls inside the visible month.
  const monthCount = useMemo(() => {
    const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;
    return events.filter((e) => e.date.startsWith(prefix)).length;
  }, [events, year, month]);

  const spaceName = (id: string) => spaces.find((s) => s.id === id)?.name ?? id;

  const selectedEvents = eventsByDay.get(selectedISO) ?? [];
  const selectedDate = parseISO(selectedISO);
  const selectedInView =
    selectedDate.getFullYear() === year && selectedDate.getMonth() === month;

  const go = (delta: number) =>
    setMonthIndex((i) => Math.min(MAX_INDEX, Math.max(MIN_INDEX, i + delta)));

  const jumpToToday = () => {
    setMonthIndex(TODAY_MONTH_INDEX);
    setSelectedISO(TODAY_ISO);
  };

  return (
    <TabFade k="calendar">
      <SectionTitle
        title="Calendar"
        subtitle="Every booking across the property, month by month."
        icon={CalendarDays}
        actions={
          <button
            onClick={jumpToToday}
            className="rounded-full border border-sand bg-bone px-3.5 py-1.5 text-sm font-semibold text-cocoa transition hover:bg-sand/40 hover:text-ink"
          >
            Today
          </button>
        }
      />

      <div className="grid gap-5 lg:grid-cols-3">
        {/* ---------------- Calendar grid ---------------- */}
        <Card className="lg:col-span-2" pad={false}>
          {/* Month header */}
          <div className="flex items-center justify-between gap-3 border-b border-sand/60 px-5 py-4">
            <div className="flex items-baseline gap-2">
              <h2 className="font-display text-2xl text-ink">{monthName(month)}</h2>
              <span className="font-display text-2xl text-stone">{year}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden text-xs font-medium text-cocoa/60 sm:inline">
                {monthCount} event{monthCount === 1 ? "" : "s"}
              </span>
              <IconButton
                icon={ChevronLeft}
                label="Previous month"
                onClick={() => go(-1)}
                className={cn(monthIndex <= MIN_INDEX && "pointer-events-none opacity-40")}
              />
              <IconButton
                icon={ChevronRight}
                label="Next month"
                onClick={() => go(1)}
                className={cn(monthIndex >= MAX_INDEX && "pointer-events-none opacity-40")}
              />
            </div>
          </div>

          {/* Weekday labels */}
          <div className="grid grid-cols-7 border-b border-sand/60 bg-linen/30">
            {weekdayLabels.map((d) => (
              <div
                key={d}
                className="px-2 py-2 text-center text-[0.65rem] font-bold uppercase tracking-widest text-cocoa/55"
              >
                <span className="hidden sm:inline">{d}</span>
                <span className="sm:hidden">{d[0]}</span>
              </div>
            ))}
          </div>

          {/* Day cells */}
          <AnimatePresence mode="wait">
            <motion.div
              key={monthIndex}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-7"
            >
              {cells.map((cell) => {
                const dayEvents = eventsByDay.get(cell.iso) ?? [];
                const isSelected = cell.iso === selectedISO;
                const shown = dayEvents.slice(0, 2);
                const extra = dayEvents.length - shown.length;

                return (
                  <button
                    key={cell.iso}
                    onClick={() => setSelectedISO(cell.iso)}
                    className={cn(
                      "group relative flex min-h-[88px] flex-col gap-1 border-b border-r border-sand/50 p-1.5 text-left transition md:min-h-[104px]",
                      "hover:bg-linen/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-wine/50",
                      !cell.inMonth && "bg-bone/40",
                      isSelected && "bg-wine/[0.06] ring-2 ring-inset ring-wine/40",
                    )}
                  >
                    {/* Day number */}
                    <span
                      className={cn(
                        "grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-semibold tabular-nums",
                        cell.isToday && "bg-wine text-cream",
                        !cell.isToday && cell.inMonth && cell.isPast && "text-stone",
                        !cell.isToday && cell.inMonth && !cell.isPast && "text-espresso",
                        !cell.inMonth && "text-stone/50",
                      )}
                    >
                      {cell.date.getDate()}
                    </span>

                    {/* Event chips */}
                    <div className="flex flex-col gap-1 overflow-hidden">
                      {shown.map((e) => {
                        const a = ACCENTS[e.accent] ?? ACCENTS.wine;
                        const dim = cell.isPast && !cell.isToday;
                        return (
                          <span
                            key={e.id}
                            title={`${formatTime(e.startTime)} · ${e.title}`}
                            className={cn(
                              "flex items-center gap-1 truncate rounded-md px-1.5 py-0.5 text-[0.65rem] font-semibold leading-tight text-cream",
                              dim && "opacity-60",
                            )}
                            style={{ backgroundColor: a.solid }}
                          >
                            <span className="hidden tabular-nums opacity-90 sm:inline">
                              {formatTime(e.startTime)}
                            </span>
                            <span className="truncate">{e.title}</span>
                          </span>
                        );
                      })}
                      {extra > 0 && (
                        <span className="px-1 text-[0.62rem] font-bold text-cocoa/55">
                          +{extra} more
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </motion.div>
          </AnimatePresence>

          {/* Status legend */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-sand/60 px-5 py-3">
            <span className="text-[0.65rem] font-bold uppercase tracking-widest text-cocoa/45">
              Status
            </span>
            {STATUS_LEGEND.map((s) => (
              <Pill key={s.status} status={s.status} dot>
                {s.label}
              </Pill>
            ))}
          </div>
        </Card>

        {/* ---------------- Selected-day panel ---------------- */}
        <Card pad={false} className="flex flex-col">
          <div className="border-b border-sand/60 px-5 py-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-wine">
              <CalendarRange className="h-4 w-4" />
              {selectedISO === TODAY_ISO ? "Today" : "Selected day"}
            </div>
            <h3 className="mt-1 font-display text-xl text-ink">
              {formatDate(selectedISO, { long: true, weekday: true })}
            </h3>
            <p className="mt-0.5 text-sm text-cocoa/60">
              {selectedEvents.length === 0
                ? "No events scheduled"
                : `${selectedEvents.length} event${selectedEvents.length === 1 ? "" : "s"}`}
              {!selectedInView && " · outside current month"}
            </p>
          </div>

          <div className="flex-1 space-y-3 px-5 py-4">
            <AnimatePresence mode="popLayout" initial={false}>
              {selectedEvents.length === 0 ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-sand py-10 text-center"
                >
                  <CalendarOff className="h-7 w-7 text-stone" />
                  <p className="text-sm font-medium text-cocoa/70">Nothing booked</p>
                  <p className="text-xs text-cocoa/50">Pick another day to see its lineup.</p>
                </motion.div>
              ) : (
                selectedEvents.map((e) => {
                  const a = ACCENTS[e.accent] ?? ACCENTS.wine;
                  return (
                    <motion.div
                      key={e.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="relative overflow-hidden rounded-xl border border-sand/70 bg-linen/30 p-3"
                    >
                      {/* Accent spine */}
                      <span
                        className="absolute inset-y-0 left-0 w-1"
                        style={{ backgroundColor: a.solid }}
                      />
                      <div className="flex items-start justify-between gap-2 pl-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: a.solid }}
                            />
                            <span className="truncate font-display text-base leading-tight text-ink">
                              {e.title}
                            </span>
                          </div>
                          <div className="mt-0.5 text-xs text-cocoa/55">{e.eventType}</div>
                        </div>
                        <Pill status={e.status} dot>
                          {e.status}
                        </Pill>
                      </div>

                      <div className="mt-2.5 space-y-1.5 pl-2 text-sm text-cocoa/75">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 shrink-0 text-stone" />
                          {formatTime(e.startTime)}–{formatTime(e.endTime)}
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 shrink-0 text-stone" />
                          <span className="truncate">{spaceName(e.space)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 shrink-0 text-stone" />
                          {e.guestCount} guests
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>
          </div>
        </Card>
      </div>
    </TabFade>
  );
}

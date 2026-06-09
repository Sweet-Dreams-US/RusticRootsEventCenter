import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, CalendarCheck, Sparkles, ArrowRight } from "lucide-react";
import { useStore } from "@/lib/store";
import { monthMatrix, monthName, weekdayLabels, formatDate, parseISO } from "@/lib/format";
import { dayStatus, nextOpenSaturdays } from "@/lib/availability";
import { TODAY } from "@/lib/clock";
import { SectionHeader } from "@/components/site/SectionHeader";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { scrollToId } from "@/lib/scroll";
import { cn } from "@/lib/cn";
import type { DayStatus } from "@/lib/types";

const MIN_INDEX = TODAY.getFullYear() * 12 + TODAY.getMonth();
const MAX_INDEX = MIN_INDEX + 15;

const LEGEND: { status: DayStatus; label: string; dot: string }[] = [
  { status: "available", label: "Available", dot: "bg-vine" },
  { status: "held", label: "On hold", dot: "bg-honey" },
  { status: "booked", label: "Booked", dot: "bg-wine" },
  { status: "closed", label: "Closed", dot: "bg-stone" },
];

export function Availability({
  selected,
  onPick,
}: {
  selected: string | null;
  onPick: (iso: string) => void;
}) {
  const events = useStore((s) => s.events);
  const [view, setView] = useState({ y: TODAY.getFullYear(), m: TODAY.getMonth() });
  const index = view.y * 12 + view.m;
  const cells = monthMatrix(view.y, view.m, TODAY);
  const openSaturdays = nextOpenSaturdays(events, TODAY, 4);

  const shift = (delta: number) => {
    const next = index + delta;
    if (next < MIN_INDEX || next > MAX_INDEX) return;
    setView({ y: Math.floor(next / 12), m: next % 12 });
  };

  const selStatus = selected ? dayStatus(selected, events, TODAY) : null;

  return (
    <section id="availability" className="relative bg-cream py-24 md:py-32">
      <div className="wrap">
        <SectionHeader
          scriptOverline="save the date"
          eyebrow="Availability"
          title={
            <>
              Is your date <span className="italic text-wine">still open?</span>
            </>
          }
          intro="Check live availability below, then request your date in seconds. We'll confirm within 24 hours."
        />

        <div className="mt-14 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          {/* Calendar card */}
          <Reveal>
            <div className="rounded-[2rem] border border-sand bg-bone p-5 shadow-soft paper-grain sm:p-8">
              <div className="mb-6 flex items-center justify-between">
                <h3 className="font-display text-3xl">
                  {monthName(view.m)} <span className="text-wine">{view.y}</span>
                </h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => shift(-1)}
                    disabled={index <= MIN_INDEX}
                    className="grid h-10 w-10 place-items-center rounded-full border border-sand text-espresso transition hover:bg-wine hover:text-cream disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-espresso"
                    aria-label="Previous month"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => shift(1)}
                    disabled={index >= MAX_INDEX}
                    className="grid h-10 w-10 place-items-center rounded-full border border-sand text-espresso transition hover:bg-wine hover:text-cream disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-espresso"
                    aria-label="Next month"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="mb-2 grid grid-cols-7 gap-1.5">
                {weekdayLabels.map((w) => (
                  <div key={w} className="py-1 text-center text-[0.65rem] font-bold uppercase tracking-widest text-espresso/40">
                    {w}
                  </div>
                ))}
              </div>

              <motion.div
                key={`${view.y}-${view.m}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="grid grid-cols-7 gap-1.5"
              >
                {cells.map((cell) => {
                  if (!cell.inMonth) return <div key={cell.iso} className="aspect-square" />;
                  const { status } = dayStatus(cell.iso, events, TODAY);
                  const isSel = selected === cell.iso;
                  const selectable = !cell.isPast && status === "available";

                  return (
                    <button
                      key={cell.iso}
                      disabled={!selectable}
                      onClick={() => selectable && onPick(cell.iso)}
                      className={cn(
                        "relative grid aspect-square place-items-center rounded-xl text-sm font-semibold transition-all duration-200",
                        cell.isPast && "text-stone/40",
                        !cell.isPast && status === "available" && !isSel && "bg-cream text-ink hover:-translate-y-0.5 hover:bg-wine hover:text-cream hover:shadow-soft",
                        isSel && "scale-[1.04] bg-wine text-cream shadow-lift ring-2 ring-wine ring-offset-2 ring-offset-bone",
                        !cell.isPast && status === "held" && "cursor-not-allowed bg-honey/25 text-espresso/70",
                        !cell.isPast && status === "booked" && "cursor-not-allowed bg-wine/15 text-wine/60",
                        !cell.isPast && status === "closed" && "cursor-not-allowed bg-sand/40 text-stone/50",
                      )}
                      title={
                        status === "available"
                          ? "Available — tap to request"
                          : status === "held"
                            ? "On hold — ask us about the waitlist"
                            : status === "booked"
                              ? "Already booked"
                              : "Closed"
                      }
                    >
                      {cell.date.getDate()}
                      {!cell.isPast && status !== "available" && status !== "closed" && (
                        <span
                          className={cn(
                            "absolute bottom-1 h-1 w-1 rounded-full",
                            status === "held" ? "bg-honey" : "bg-wine",
                          )}
                        />
                      )}
                      {cell.isToday && (
                        <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-clay" />
                      )}
                    </button>
                  );
                })}
              </motion.div>

              {/* Legend */}
              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-sand pt-5">
                {LEGEND.map((l) => (
                  <span key={l.status} className="flex items-center gap-2 text-xs font-medium text-espresso/70">
                    <span className={cn("h-2.5 w-2.5 rounded-full", l.dot)} /> {l.label}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Side panel */}
          <Reveal delay={0.1}>
            <div className="flex h-full flex-col gap-5">
              <div className="relative flex-1 overflow-hidden rounded-[2rem] bg-gradient-to-br from-wine to-wine-deep p-8 text-cream shadow-lift">
                <div className="paper-grain absolute inset-0 opacity-20 mix-blend-overlay" />
                <div className="relative">
                  <Sparkles className="h-7 w-7 text-honey" />
                  <AnimatePresence mode="wait">
                    {selected && selStatus?.status === "available" ? (
                      <motion.div
                        key={selected}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                      >
                        <p className="mt-5 font-script text-3xl text-honey">your date is open!</p>
                        <p className="mt-1 font-display text-4xl leading-tight">
                          {formatDate(selected, { long: true, weekday: true })}
                        </p>
                        <p className="mt-3 text-cream/80">
                          {parseISO(selected).getDay() === 6
                            ? "A Saturday — our most-loved day to celebrate."
                            : "A wonderful day for a weekday gathering or intimate affair."}
                        </p>
                        <Button
                          variant="gold"
                          size="lg"
                          className="mt-6"
                          onClick={() => scrollToId("book")}
                          iconRight={<ArrowRight className="h-5 w-5" />}
                        >
                          Request this date
                        </Button>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="empty"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                      >
                        <p className="mt-5 font-display text-3xl leading-tight">
                          Pick an open date to begin.
                        </p>
                        <p className="mt-3 text-cream/80">
                          Tap any available day on the calendar, or start with one of our next open
                          Saturdays:
                        </p>
                        <div className="mt-5 flex flex-wrap gap-2">
                          {openSaturdays.map((iso) => (
                            <button
                              key={iso}
                              onClick={() => onPick(iso)}
                              className="rounded-full bg-cream/15 px-4 py-2 text-sm font-semibold backdrop-blur transition hover:bg-honey hover:text-ink"
                            >
                              {formatDate(iso)}
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-sand bg-bone p-5 text-sm text-espresso/80">
                <CalendarCheck className="h-8 w-8 shrink-0 text-vine" />
                <p>
                  Holding a date is free and comes with no obligation — it simply pauses the calendar
                  while we chat.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

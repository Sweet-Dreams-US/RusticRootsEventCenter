import { useMemo } from "react";
import { motion } from "motion/react";
import {
  CalendarHeart,
  MapPin,
  Users,
  Clock,
  AlarmClock,
  BadgeCheck,
  CalendarClock,
  CalendarX2,
  Sparkles,
  History,
} from "lucide-react";
import { useStore } from "@/lib/store";
import type { EventBooking, Shift, Staff, VenueSpace } from "@/lib/types";
import { TODAY, TODAY_ISO } from "@/lib/clock";
import { formatDate, formatTime, relativeFromNow } from "@/lib/format";
import { Card, Pill, Avatar, SectionTitle, EmptyState, TabFade } from "@/components/dashboard/kit";
import { ACCENTS, accentGradient } from "@/lib/cn";

// Build an ISO datetime (anchored to the event's day + start) so we can get a
// human "in 3 days" style relative string off the demo's fixed "today".
function eventStartISO(e: EventBooking): string {
  return `${e.date}T${e.startTime}:00`;
}

export function MyEvents() {
  const currentStaffId = useStore((s) => s.currentStaffId);
  const events = useStore((s) => s.events);
  const shifts = useStore((s) => s.shifts);
  const staff = useStore((s) => s.staff);
  const spaces = useStore((s) => s.spaces);

  const me = staff.find((s) => s.id === currentStaffId);

  // Everything I'm assigned to, split into what's ahead vs. already done.
  const { upcoming, past } = useMemo(() => {
    const mine = events
      .filter((e) => e.staffIds.includes(currentStaffId))
      .sort((a, b) => a.date.localeCompare(b.date));

    const upcoming = mine.filter(
      (e) => e.date >= TODAY_ISO && e.status !== "cancelled" && e.status !== "completed",
    );
    const past = mine
      .filter((e) => e.status === "completed" || e.date < TODAY_ISO)
      .reverse();

    return { upcoming, past };
  }, [events, currentStaffId]);

  // My shift on a given event (call time + role), if one exists.
  const myShiftFor = (eventId: string): Shift | undefined =>
    shifts.find((sh) => sh.staffId === currentStaffId && sh.eventId === eventId);

  const nextEvent = upcoming[0];
  const nextRelative = nextEvent ? relativeFromNow(eventStartISO(nextEvent), TODAY) : null;

  const firstName = me?.name.split(" ")[0] ?? "there";

  return (
    <TabFade k="my-events">
      <SectionTitle
        title="My Events"
        subtitle={
          me ? `${me.name} · ${me.role}` : "Events you're on the crew for"
        }
        icon={CalendarHeart}
      />

      {/* Personal stat header */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatTile
          icon={CalendarClock}
          accent="wine"
          label="Upcoming events"
          value={String(upcoming.length)}
          hint={upcoming.length === 1 ? "on your lineup" : "on your lineup"}
        />
        <StatTile
          icon={Sparkles}
          accent={nextEvent ? nextEvent.accent : "sage"}
          label="Next up"
          value={nextEvent ? nextRelative ?? "soon" : "—"}
          hint={nextEvent ? nextEvent.title : "Nothing scheduled"}
        />
        <StatTile
          icon={BadgeCheck}
          accent="vine"
          label="Events worked"
          value={String(past.length)}
          hint="this season"
        />
      </div>

      {/* Upcoming lineup */}
      {upcoming.length === 0 ? (
        <EmptyState
          icon={CalendarX2}
          title={`No upcoming events, ${firstName}.`}
          hint="When you're added to an event crew, it'll show up here with your call time."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {upcoming.map((e, i) => (
            <MyEventCard
              key={e.id}
              event={e}
              index={i}
              shift={myShiftFor(e.id)}
              staff={staff}
              spaces={spaces}
              currentStaffId={currentStaffId}
            />
          ))}
        </div>
      )}

      {/* Past events — quieter, faded section */}
      {past.length > 0 && (
        <div className="mt-10">
          <div className="mb-4 flex items-center gap-2">
            <History className="h-4 w-4 text-stone" />
            <h2 className="font-display text-lg text-cocoa/70">Past events you worked</h2>
            <span className="text-xs text-cocoa/45">({past.length})</span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {past.map((e) => (
              <PastEventRow
                key={e.id}
                event={e}
                shift={myShiftFor(e.id)}
                space={spaces.find((s) => s.id === e.space)}
              />
            ))}
          </div>
        </div>
      )}
    </TabFade>
  );
}

function StatTile({
  icon: Icon,
  accent,
  label,
  value,
  hint,
}: {
  icon: typeof CalendarClock;
  accent: string;
  label: string;
  value: string;
  hint?: string;
}) {
  const a = ACCENTS[accent] ?? ACCENTS.wine;
  return (
    <Card className="relative overflow-hidden">
      <div
        className="absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-[0.10]"
        style={{ backgroundColor: a.solid }}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[0.7rem] font-semibold uppercase tracking-widest text-cocoa/70">
            {label}
          </div>
          <div className="mt-2 truncate font-display text-2xl capitalize text-ink">{value}</div>
          {hint && <div className="mt-0.5 truncate text-xs text-cocoa/60">{hint}</div>}
        </div>
        <div
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
          style={{ backgroundColor: `color-mix(in oklab, ${a.solid} 14%, transparent)`, color: a.solid }}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}

function MyEventCard({
  event: e,
  index,
  shift,
  staff,
  spaces,
  currentStaffId,
}: {
  event: EventBooking;
  index: number;
  shift?: Shift;
  staff: Staff[];
  spaces: VenueSpace[];
  currentStaffId: string;
}) {
  const space = spaces.find((s) => s.id === e.space);
  const a = ACCENTS[e.accent] ?? ACCENTS.wine;

  // The rest of the crew (everyone but me).
  const teammates = e.staffIds
    .filter((id) => id !== currentStaffId)
    .map((id) => staff.find((s) => s.id === id))
    .filter((s): s is Staff => Boolean(s));

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
    >
      <Card className="flex h-full flex-col transition hover:-translate-y-1 hover:shadow-lg">
        {/* Header: date badge + title + status */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div
              className="flex h-12 w-12 flex-col items-center justify-center rounded-xl text-cream"
              style={{ backgroundColor: a.solid }}
            >
              <span className="text-[0.58rem] font-bold uppercase leading-none">
                {formatDate(e.date).split(" ")[0]}
              </span>
              <span className="font-display text-lg leading-none">{Number(e.date.slice(8, 10))}</span>
            </div>
            <div className="min-w-0">
              <div className="font-display text-lg leading-tight text-ink">{e.title}</div>
              <div className="text-xs text-cocoa/60">{e.eventType}</div>
            </div>
          </div>
          <Pill status={e.status} dot>
            {e.status}
          </Pill>
        </div>

        {/* Logistics */}
        <div className="mt-4 space-y-1.5 text-sm text-cocoa/75">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-stone" /> {space?.name ?? e.space}
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-stone" /> {e.guestCount} guests
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-stone" /> {formatTime(e.startTime)}–{formatTime(e.endTime)}
          </div>
        </div>

        {/* My role / call time — the part that makes this card personal. */}
        <div
          className="mt-4 rounded-xl p-3 text-cream"
          style={{ backgroundImage: accentGradient(e.accent) }}
        >
          <div className="flex items-center gap-1.5 text-[0.62rem] font-bold uppercase tracking-widest text-cream/80">
            <AlarmClock className="h-3.5 w-3.5" /> Your call time
          </div>
          {shift ? (
            <>
              <div className="mt-1 font-display text-2xl leading-none">{formatTime(shift.start)}</div>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-cream/85">
                <span className="font-semibold">{shift.role}</span>
                <span className="text-cream/55">·</span>
                <span>
                  shift {formatTime(shift.start)}–{formatTime(shift.end)}
                </span>
              </div>
            </>
          ) : (
            <div className="mt-1 text-sm text-cream/85">
              Call time TBD — check with your coordinator.
            </div>
          )}
        </div>

        {/* The rest of the crew */}
        <div className="mt-4 flex items-center justify-between border-t border-sand/60 pt-3">
          <span className="text-xs font-medium text-cocoa/55">
            {teammates.length > 0 ? "On the crew with you" : "You're the only one assigned"}
          </span>
          {teammates.length > 0 && (
            <div className="flex -space-x-2">
              {teammates.slice(0, 5).map((s) => (
                <Avatar key={s.id} name={s.name} hue={s.hue} size={26} className="ring-2 ring-bone" />
              ))}
              {teammates.length > 5 && (
                <span className="grid h-[26px] w-[26px] place-items-center rounded-full bg-sand text-[0.62rem] font-bold text-cocoa ring-2 ring-bone">
                  +{teammates.length - 5}
                </span>
              )}
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
}

function PastEventRow({
  event: e,
  shift,
  space,
}: {
  event: EventBooking;
  shift?: Shift;
  space?: VenueSpace;
}) {
  const a = ACCENTS[e.accent] ?? ACCENTS.wine;
  return (
    <Card pad={false} className="flex items-center gap-3 p-3 opacity-75 transition hover:opacity-100">
      <div
        className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg text-cream/95"
        style={{ backgroundColor: a.solid }}
      >
        <span className="text-[0.5rem] font-bold uppercase leading-none">
          {formatDate(e.date).split(" ")[0]}
        </span>
        <span className="font-display text-base leading-none">{Number(e.date.slice(8, 10))}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate font-medium text-cocoa">{e.title}</div>
        <div className="truncate text-xs text-cocoa/55">
          {formatDate(e.date)}
          {space ? ` · ${space.name}` : ""}
          {shift ? ` · ${shift.role}` : ""}
        </div>
      </div>
      <Pill status={e.status}>{e.status}</Pill>
    </Card>
  );
}

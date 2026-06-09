import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Inbox,
  X,
  PhoneCall,
  Mail,
  NotebookPen,
  MapPin,
  Sparkles,
  ChevronRight,
  Users,
  CalendarDays,
  CircleDollarSign,
  Clock,
  LayoutGrid,
  Table as TableIcon,
  CheckCircle2,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { PIPELINE } from "@/lib/types";
import type { Inquiry, PipelineStage, ActivityLogEntry } from "@/lib/types";
import { TODAY } from "@/lib/clock";
import { currency, formatDate, formatDateTime, relativeFromNow, initials } from "@/lib/format";
import { Card, Pill, Avatar, SectionTitle, IconButton, TabFade } from "@/components/dashboard/kit";
import { cn, ACCENTS } from "@/lib/cn";

const ACTIVITY_ICON: Record<ActivityLogEntry["kind"], typeof Inbox> = {
  note: NotebookPen,
  call: PhoneCall,
  email: Mail,
  stage: ChevronRight,
  tour: MapPin,
  system: Sparkles,
};

export function Inquiries() {
  const { inquiries, staff, role, setInquiryStage } = useStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [view, setView] = useState<"board" | "table">("board");
  const [dragId, setDragId] = useState<string | null>(null);
  const [overStage, setOverStage] = useState<PipelineStage | null>(null);

  const selected = inquiries.find((q) => q.id === selectedId) ?? null;
  const totalPipeline = useMemo(
    () =>
      inquiries
        .filter((q) => !["booked", "lost"].includes(q.stage))
        .reduce((s, q) => s + q.estValue, 0),
    [inquiries],
  );

  const drop = (stage: PipelineStage) => {
    if (dragId) {
      const q = inquiries.find((i) => i.id === dragId);
      if (q && q.stage !== stage) setInquiryStage(dragId, stage);
    }
    setDragId(null);
    setOverStage(null);
  };

  return (
    <TabFade k="inquiries">
      <SectionTitle
        title="Booking Inquiries"
        subtitle={`${inquiries.filter((q) => !["booked", "lost"].includes(q.stage)).length} open · ${currency(totalPipeline)} in pipeline`}
        icon={Inbox}
        actions={
          <div className="flex gap-1 rounded-lg border border-sand bg-bone p-1">
            <IconButton icon={LayoutGrid} label="Board view" active={view === "board"} onClick={() => setView("board")} />
            <IconButton icon={TableIcon} label="Table view" active={view === "table"} onClick={() => setView("table")} />
          </div>
        }
      />

      {view === "board" ? (
        <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-3">
          {PIPELINE.map((col) => {
            const cards = inquiries
              .filter((q) => q.stage === col.key)
              .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
            const value = cards.reduce((s, q) => s + q.estValue, 0);
            const a = ACCENTS[col.accent] ?? ACCENTS.wine;
            return (
              <div
                key={col.key}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOverStage(col.key);
                }}
                onDragLeave={() => setOverStage((s) => (s === col.key ? null : s))}
                onDrop={() => drop(col.key)}
                className={cn(
                  "flex w-[270px] shrink-0 flex-col rounded-2xl border bg-linen/40 p-2 transition",
                  overStage === col.key ? "border-wine bg-wine/[0.04]" : "border-sand/60",
                )}
              >
                <div className="flex items-center justify-between px-2 py-2">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: a.solid }} />
                    <span className="text-sm font-bold text-ink">{col.label}</span>
                    <span className="rounded-full bg-sand/70 px-1.5 text-xs font-semibold text-cocoa">{cards.length}</span>
                  </div>
                  {value > 0 && <span className="text-[0.7rem] font-medium text-cocoa/55">{currency(value)}</span>}
                </div>
                <div className="flex flex-col gap-2">
                  {cards.map((q) => (
                    <InquiryCard
                      key={q.id}
                      q={q}
                      owner={staff.find((s) => s.id === q.owner)}
                      onOpen={() => setSelectedId(q.id)}
                      onDragStart={() => setDragId(q.id)}
                      onDragEnd={() => setDragId(null)}
                      dragging={dragId === q.id}
                    />
                  ))}
                  {cards.length === 0 && (
                    <div className="rounded-xl border border-dashed border-sand py-6 text-center text-xs text-stone">
                      Drop here
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <InquiryTable inquiries={inquiries} staff={staff} onOpen={setSelectedId} />
      )}

      <AnimatePresence>
        {selected && (
          <InquiryDrawer key={selected.id} inquiry={selected} role={role} onClose={() => setSelectedId(null)} />
        )}
      </AnimatePresence>
    </TabFade>
  );
}

function InquiryCard({
  q,
  owner,
  onOpen,
  onDragStart,
  onDragEnd,
  dragging,
}: {
  q: Inquiry;
  owner?: { name: string; hue: number };
  onOpen: () => void;
  onDragStart: () => void;
  onDragEnd: () => void;
  dragging: boolean;
}) {
  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onOpen}
      className={cn(
        "cursor-pointer rounded-xl border border-sand/70 bg-bone p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md active:cursor-grabbing",
        dragging && "opacity-40",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="font-semibold leading-tight text-ink">{q.name}</span>
        <Pill accent="stone" className="!px-1.5 !py-0.5 !text-[0.62rem]">{q.eventType}</Pill>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-cocoa/70">
        <span className="inline-flex items-center gap-1">
          <CalendarDays className="h-3.5 w-3.5" /> {formatDate(q.desiredDate)}
        </span>
        <span className="inline-flex items-center gap-1">
          <Users className="h-3.5 w-3.5" /> {q.guestCount}
        </span>
      </div>
      <div className="mt-2.5 flex items-center justify-between">
        <span className="text-sm font-bold text-vine">{currency(q.estValue)}</span>
        <div className="flex items-center gap-1.5">
          {q.callbackAt && (
            <span className="inline-flex items-center gap-1 rounded-full bg-honey/20 px-1.5 py-0.5 text-[0.62rem] font-semibold text-cocoa">
              <PhoneCall className="h-3 w-3" /> {relativeFromNow(q.callbackAt, TODAY)}
            </span>
          )}
          {owner ? (
            <Avatar name={owner.name} hue={owner.hue} size={22} />
          ) : (
            <span className="grid h-[22px] w-[22px] place-items-center rounded-full border border-dashed border-stone text-[0.6rem] text-stone">
              ?
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function InquiryTable({
  inquiries,
  staff,
  onOpen,
}: {
  inquiries: Inquiry[];
  staff: { id: string; name: string; hue: number }[];
  onOpen: (id: string) => void;
}) {
  const sorted = [...inquiries].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <Card pad={false} className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-sand/70 text-left text-[0.7rem] uppercase tracking-wider text-cocoa/55">
              <th className="px-4 py-3 font-semibold">Client</th>
              <th className="px-4 py-3 font-semibold">Event</th>
              <th className="px-4 py-3 font-semibold">Date</th>
              <th className="px-4 py-3 font-semibold">Guests</th>
              <th className="px-4 py-3 font-semibold">Value</th>
              <th className="px-4 py-3 font-semibold">Stage</th>
              <th className="px-4 py-3 font-semibold">Owner</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand/50">
            {sorted.map((q) => {
              const owner = staff.find((s) => s.id === q.owner);
              return (
                <tr key={q.id} onClick={() => onOpen(q.id)} className="cursor-pointer transition hover:bg-sand/30">
                  <td className="px-4 py-3 font-semibold text-ink">{q.name}</td>
                  <td className="px-4 py-3 text-cocoa">{q.eventType}</td>
                  <td className="px-4 py-3 text-cocoa">{formatDate(q.desiredDate)}</td>
                  <td className="px-4 py-3 text-cocoa">{q.guestCount}</td>
                  <td className="px-4 py-3 font-semibold text-vine">{currency(q.estValue)}</td>
                  <td className="px-4 py-3"><Pill status={q.stage} dot>{PIPELINE.find((p) => p.key === q.stage)?.label}</Pill></td>
                  <td className="px-4 py-3">{owner ? <Avatar name={owner.name} hue={owner.hue} size={26} /> : <span className="text-stone">—</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function InquiryDrawer({
  inquiry,
  role,
  onClose,
}: {
  inquiry: Inquiry;
  role: string;
  onClose: () => void;
}) {
  const { staff, setInquiryStage, addActivity, setCallback, setOwner } = useStore();
  const [logKind, setLogKind] = useState<ActivityLogEntry["kind"]>("call");
  const [logText, setLogText] = useState("");
  const whoName = role === "admin" ? "Rachel Byler" : role === "manager" ? "JR Byler" : "Staff";

  const addLog = () => {
    if (!logText.trim()) return;
    addActivity(inquiry.id, {
      at: new Date().toISOString().slice(0, 19),
      who: whoName,
      kind: logKind,
      text: logText.trim(),
    });
    setLogText("");
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm"
      />
      <motion.aside
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 320, damping: 34 }}
        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[460px] flex-col bg-cream shadow-2xl"
      >
        {/* header */}
        <div className="flex items-start justify-between gap-3 border-b border-sand bg-bone px-6 py-5">
          <div>
            <Pill accent="stone" className="mb-2">{inquiry.source}</Pill>
            <h2 className="font-display text-2xl text-ink">{inquiry.name}</h2>
            <p className="text-sm text-cocoa/70">
              {inquiry.eventType} · {formatDate(inquiry.desiredDate, { long: true })}
              {inquiry.flexibleDates && " (flexible)"}
            </p>
          </div>
          <IconButton icon={X} label="Close" onClick={onClose} />
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* quick facts */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <Fact icon={Users} label="Guests" value={String(inquiry.guestCount)} />
            <Fact icon={CircleDollarSign} label="Est. value" value={currency(inquiry.estValue)} />
            <Fact icon={CalendarDays} label="Received" value={relativeFromNow(inquiry.createdAt, TODAY)} />
          </div>

          {/* contact */}
          <div className="rounded-xl border border-sand bg-bone p-4 text-sm">
            <a href={`mailto:${inquiry.email}`} className="flex items-center gap-2 text-cocoa hover:text-wine">
              <Mail className="h-4 w-4" /> {inquiry.email}
            </a>
            <a href={`tel:${inquiry.phone}`} className="mt-2 flex items-center gap-2 text-cocoa hover:text-wine">
              <PhoneCall className="h-4 w-4" /> {inquiry.phone}
            </a>
          </div>

          {inquiry.message && (
            <div>
              <Label>Their message</Label>
              <p className="rounded-xl bg-linen/60 p-3 text-sm italic leading-relaxed text-espresso/85">
                "{inquiry.message}"
              </p>
            </div>
          )}

          {/* stage */}
          <div>
            <Label>Pipeline stage</Label>
            <div className="flex flex-wrap gap-1.5">
              {PIPELINE.map((p) => {
                const active = inquiry.stage === p.key;
                const a = ACCENTS[p.accent] ?? ACCENTS.wine;
                return (
                  <button
                    key={p.key}
                    onClick={() => setInquiryStage(inquiry.id, p.key)}
                    className={cn(
                      "rounded-full px-3 py-1.5 text-xs font-semibold transition",
                      active ? "text-cream shadow" : "bg-sand/50 text-cocoa hover:bg-sand",
                    )}
                    style={active ? { backgroundColor: a.solid } : undefined}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* owner + callback */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Owner</Label>
              <select
                value={inquiry.owner ?? ""}
                onChange={(e) => setOwner(inquiry.id, e.target.value)}
                className="w-full rounded-lg border border-sand bg-bone px-3 py-2 text-sm outline-none focus:border-wine"
              >
                <option value="">Unassigned</option>
                {staff
                  .filter((s) => ["Owner", "Venue Manager", "Event Coordinator"].includes(s.role))
                  .map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
              </select>
            </div>
            <div>
              <Label>Callback</Label>
              <input
                type="datetime-local"
                value={inquiry.callbackAt ?? ""}
                onChange={(e) => setCallback(inquiry.id, e.target.value || null)}
                className="w-full rounded-lg border border-sand bg-bone px-2 py-2 text-sm outline-none focus:border-wine"
              />
            </div>
          </div>

          {/* log activity */}
          <div>
            <Label>Log an interaction</Label>
            <div className="rounded-xl border border-sand bg-bone p-3">
              <div className="mb-2 flex gap-1">
                {(["call", "email", "note", "tour"] as const).map((k) => {
                  const Icon = ACTIVITY_ICON[k];
                  return (
                    <button
                      key={k}
                      onClick={() => setLogKind(k)}
                      className={cn(
                        "flex flex-1 items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-semibold capitalize transition",
                        logKind === k ? "bg-wine text-cream" : "bg-sand/40 text-cocoa hover:bg-sand",
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" /> {k}
                    </button>
                  );
                })}
              </div>
              <textarea
                rows={2}
                value={logText}
                onChange={(e) => setLogText(e.target.value)}
                placeholder={`Add a ${logKind} note…`}
                className="w-full resize-none rounded-lg border border-sand bg-cream px-3 py-2 text-sm outline-none focus:border-wine"
              />
              <button
                onClick={addLog}
                disabled={!logText.trim()}
                className="mt-2 w-full rounded-lg bg-wine py-2 text-sm font-semibold text-cream transition hover:bg-wine-deep disabled:opacity-40"
              >
                Add to timeline
              </button>
            </div>
          </div>

          {/* timeline */}
          <div>
            <Label>Activity</Label>
            <ol className="relative ml-3 space-y-4 border-l-2 border-sand pl-5">
              {[...inquiry.activity].reverse().map((a) => {
                const Icon = ACTIVITY_ICON[a.kind];
                return (
                  <li key={a.id} className="relative">
                    <span className="absolute -left-[27px] grid h-6 w-6 place-items-center rounded-full bg-linen text-cocoa ring-4 ring-cream">
                      <Icon className="h-3 w-3" />
                    </span>
                    <p className="text-sm text-ink">{a.text}</p>
                    <p className="mt-0.5 text-[0.7rem] text-cocoa/55">
                      {a.who} · {formatDateTime(a.at)}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* footer action */}
        <div className="border-t border-sand bg-bone px-6 py-4">
          {inquiry.stage === "booked" ? (
            <div className="flex items-center justify-center gap-2 rounded-xl bg-vine/15 py-3 text-sm font-semibold text-vine">
              <CheckCircle2 className="h-5 w-5" /> Booked — manage it in the Events tab
            </div>
          ) : (
            <button
              onClick={() => {
                setInquiryStage(inquiry.id, "booked");
                addActivity(inquiry.id, {
                  at: new Date().toISOString().slice(0, 19),
                  who: whoName,
                  kind: "stage",
                  text: "Marked as booked 🎉",
                });
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-honey to-gold py-3 text-sm font-bold text-ink transition hover:brightness-105"
            >
              <CheckCircle2 className="h-5 w-5" /> Mark as Booked
            </button>
          )}
        </div>
      </motion.aside>
    </>
  );
}

function Fact({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-sand bg-bone py-3">
      <Icon className="mx-auto h-4 w-4 text-clay" />
      <div className="mt-1 text-sm font-bold text-ink">{value}</div>
      <div className="text-[0.65rem] uppercase tracking-wide text-cocoa/55">{label}</div>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <div className="mb-2 text-[0.7rem] font-bold uppercase tracking-widest text-cocoa/60">{children}</div>;
}

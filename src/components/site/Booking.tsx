import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { Phone, Mail, Clock, ShieldCheck, ArrowRight, PartyPopper } from "lucide-react";
import { useStore } from "@/lib/store";
import { BRAND } from "@/lib/brand";
import { formatDate } from "@/lib/format";
import { Mark } from "@/components/ui/Logo";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/cn";
import type { EventType } from "@/lib/types";

const EVENT_TYPES: EventType[] = [
  "Wedding",
  "Corporate",
  "Birthday",
  "Anniversary",
  "Reunion",
  "Celebration of Life",
  "Fundraiser",
  "Other",
];

const BUDGETS: { label: string; val?: number }[] = [
  { label: "Not sure yet" },
  { label: "Under $5,000", val: 4000 },
  { label: "$5,000 – $10,000", val: 8000 },
  { label: "$10,000 – $20,000", val: 15000 },
  { label: "$20,000 – $30,000", val: 25000 },
  { label: "$30,000+", val: 35000 },
];

const inputCls =
  "w-full rounded-xl border border-cream/20 bg-cream/[0.06] px-4 py-3 text-cream placeholder-cream/40 outline-none transition focus:border-honey focus:bg-cream/10 focus:ring-2 focus:ring-honey/40";
const labelCls = "mb-1.5 block text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-cream/60";

export function Booking({ presetDate }: { presetDate: string | null }) {
  const addInquiry = useStore((s) => s.addInquiry);
  const [submitted, setSubmitted] = useState<null | { name: string; date: string | null }>(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    eventType: "Wedding" as EventType,
    date: "",
    flexible: false,
    guestCount: "",
    budgetLabel: "Not sure yet",
    message: "",
  });

  useEffect(() => {
    if (presetDate) setForm((f) => ({ ...f, date: presetDate }));
  }, [presetDate]);

  const set = (k: keyof typeof form, v: string | boolean) => setForm((f) => ({ ...f, [k]: v }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const budget = BUDGETS.find((b) => b.label === form.budgetLabel)?.val;
    addInquiry({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      eventType: form.eventType,
      desiredDate: form.date || null,
      flexibleDates: form.flexible,
      guestCount: Number(form.guestCount) || 0,
      budget,
      message: form.message.trim(),
      source: "Website",
    });
    setSubmitted({ name: form.name.trim().split(" ")[0] || "there", date: form.date || null });
  };

  return (
    <section id="book" className="relative overflow-hidden bg-dusk py-24 text-cream md:py-32">
      <div className="paper-grain absolute inset-0 opacity-20 mix-blend-overlay" />
      <div className="pointer-events-none absolute -right-40 top-0 h-96 w-96 rounded-full bg-wine/30 blur-[120px]" />
      <div className="pointer-events-none absolute -left-40 bottom-0 h-96 w-96 rounded-full bg-plum/50 blur-[120px]" />

      <div className="wrap relative grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
        {/* Left: pitch + contact */}
        <Reveal>
          <span className="font-script text-4xl text-honey">let's begin</span>
          <h2 className="mt-2 display-md text-balance">
            Request your <span className="italic text-honey">date.</span>
          </h2>
          <p className="mt-5 max-w-md text-pretty text-lg leading-relaxed text-cream/75">
            Tell us a little about what you're dreaming up. We'll check the details, hold your date,
            and reach out within one business day — no pressure, no obligation.
          </p>

          <div className="mt-9 space-y-4">
            {[
              { icon: Phone, label: "Call us", value: BRAND.phone, href: BRAND.phoneHref },
              { icon: Mail, label: "Email", value: BRAND.email, href: BRAND.emailHref },
              { icon: Clock, label: "Typical reply", value: "Within 24 hours" },
            ].map((row) => (
              <div key={row.label} className="flex items-center gap-4">
                <div className="grid h-11 w-11 place-items-center rounded-full bg-cream/10 text-honey">
                  <row.icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-[0.7rem] uppercase tracking-widest text-cream/50">{row.label}</div>
                  {row.href ? (
                    <a href={row.href} className="uline text-lg font-medium">
                      {row.value}
                    </a>
                  ) : (
                    <div className="text-lg font-medium">{row.value}</div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 inline-flex items-center gap-2 rounded-full bg-cream/10 px-4 py-2 text-sm text-cream/80">
            <ShieldCheck className="h-4 w-4 text-vine" /> Your information is never shared.
          </div>
        </Reveal>

        {/* Right: form / success */}
        <Reveal delay={0.1}>
          <div className="relative rounded-[2rem] border border-cream/12 bg-cream/[0.05] p-6 shadow-lift backdrop-blur-sm sm:p-9">
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center py-8 text-center"
                >
                  <motion.div
                    initial={{ scale: 0, rotate: -30 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.1 }}
                    className="grid h-20 w-20 place-items-center rounded-full bg-honey text-ink"
                  >
                    <PartyPopper className="h-9 w-9" />
                  </motion.div>
                  <h3 className="mt-6 font-display text-4xl">Request received!</h3>
                  <p className="mt-3 max-w-sm text-cream/80">
                    Thank you, {submitted.name}. {submitted.date ? (
                      <>
                        We've noted <strong className="text-honey">{formatDate(submitted.date, { long: true })}</strong> and
                        will reach out within 24 hours.
                      </>
                    ) : (
                      <>We'll reach out within 24 hours to find your perfect date.</>
                    )}
                  </p>

                  <div className="mt-7 w-full rounded-2xl border border-honey/30 bg-honey/10 p-4 text-sm text-cream/85">
                    <span className="font-semibold text-honey">Demo tip:</span> your request just
                    landed in the operations dashboard.{" "}
                    <Link to="/portal" className="uline font-semibold">
                      Open the Manager Portal
                    </Link>{" "}
                    to watch it appear in the booking pipeline.
                  </div>

                  <button
                    onClick={() => {
                      setSubmitted(null);
                      setForm((f) => ({ ...f, name: "", email: "", phone: "", message: "", guestCount: "" }));
                    }}
                    className="mt-6 text-sm text-cream/60 underline-offset-4 hover:text-cream hover:underline"
                  >
                    Submit another request
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={submit}
                  className="grid gap-4 sm:grid-cols-2"
                >
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Full name</label>
                    <input
                      required
                      className={inputCls}
                      placeholder="Jamie &amp; Alex Rivera"
                      value={form.name}
                      onChange={(e) => set("name", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Email</label>
                    <input
                      required
                      type="email"
                      className={inputCls}
                      placeholder="you@email.com"
                      value={form.email}
                      onChange={(e) => set("email", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Phone</label>
                    <input
                      required
                      type="tel"
                      className={inputCls}
                      placeholder="(260) 555-0123"
                      value={form.phone}
                      onChange={(e) => set("phone", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Type of event</label>
                    <select
                      className={cn(inputCls, "appearance-none")}
                      value={form.eventType}
                      onChange={(e) => set("eventType", e.target.value)}
                    >
                      {EVENT_TYPES.map((t) => (
                        <option key={t} value={t} className="bg-dusk text-cream">
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Preferred date</label>
                    <input
                      type="date"
                      className={cn(inputCls, "[color-scheme:dark]")}
                      value={form.date}
                      onChange={(e) => set("date", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Estimated guests</label>
                    <input
                      type="number"
                      min={0}
                      className={inputCls}
                      placeholder="120"
                      value={form.guestCount}
                      onChange={(e) => set("guestCount", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Budget range</label>
                    <select
                      className={cn(inputCls, "appearance-none")}
                      value={form.budgetLabel}
                      onChange={(e) => set("budgetLabel", e.target.value)}
                    >
                      {BUDGETS.map((b) => (
                        <option key={b.label} value={b.label} className="bg-dusk text-cream">
                          {b.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Tell us what you're planning</label>
                    <textarea
                      rows={3}
                      className={cn(inputCls, "resize-none")}
                      placeholder="We're dreaming of a late-summer vineyard wedding with a ceremony at the Pergola…"
                      value={form.message}
                      onChange={(e) => set("message", e.target.value)}
                    />
                  </div>
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-cream/70 sm:col-span-2">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-honey"
                      checked={form.flexible}
                      onChange={(e) => set("flexible", e.target.checked)}
                    />
                    My dates are flexible
                  </label>

                  <button
                    type="submit"
                    className="group mt-1 flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-honey to-gold px-8 py-4 font-semibold text-ink shadow-lift transition hover:brightness-105 active:scale-[0.98] sm:col-span-2"
                  >
                    Send my request
                    <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

import { Heart, Briefcase, PartyPopper, Flower2, Users, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import { Reveal } from "@/components/ui/Reveal";
import { Marquee } from "@/components/ui/Marquee";
import { ACCENTS } from "@/lib/cn";

interface Exp {
  icon: LucideIcon;
  title: string;
  blurb: string;
  accent: string;
}

const EXPERIENCES: Exp[] = [
  { icon: Heart, title: "Weddings & Elopements", blurb: "From the first look by the pond to the last dance under the lights.", accent: "blush" },
  { icon: Briefcase, title: "Corporate & Retreats", blurb: "Offsites and celebrations that feel a world away from the office.", accent: "gold" },
  { icon: PartyPopper, title: "Showers & Milestones", blurb: "Birthdays, anniversaries, graduations — every reason to gather.", accent: "clay" },
  { icon: Flower2, title: "Celebrations of Life", blurb: "A peaceful, beautiful place to honor and remember.", accent: "sage" },
  { icon: Users, title: "Reunions & Socials", blurb: "Family and friends with two acres of room to roam.", accent: "honey" },
  { icon: Sparkles, title: "Galas & Fundraisers", blurb: "Tented, lit, and unforgettable — make your cause shine.", accent: "wine" },
];

const RIBBON = ["Weddings", "Celebrations", "Gatherings", "Anniversaries", "Receptions", "Reunions", "Galas"];

export function Experiences() {
  return (
    <section id="experiences" className="relative overflow-hidden bg-moss py-24 text-cream md:py-32">
      <div className="paper-grain absolute inset-0 opacity-20 mix-blend-overlay" />
      {/* glow accents */}
      <div className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-vine/40 blur-[100px]" />
      <div className="pointer-events-none absolute -right-32 bottom-10 h-72 w-72 rounded-full bg-wine/30 blur-[100px]" />

      <div className="wrap relative">
        <div className="flex flex-col gap-4 text-center">
          <Reveal>
            <span className="font-script text-3xl text-honey">come celebrate</span>
          </Reveal>
          <Reveal delay={0.05}>
            <span className="eyebrow mx-auto flex items-center gap-3 text-honey/90">
              <span className="h-px w-8 bg-current opacity-60" /> Every Kind of Gathering{" "}
              <span className="h-px w-8 bg-current opacity-60" />
            </span>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="display-md mx-auto max-w-2xl text-balance">
              Whatever you're celebrating, <span className="italic text-honey">we'll hold the space.</span>
            </h2>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {EXPERIENCES.map((e, i) => {
            const accent = ACCENTS[e.accent] ?? ACCENTS.wine;
            const Icon = e.icon;
            return (
              <Reveal key={e.title} delay={i * 0.07}>
                <motion.div
                  whileHover={{ y: -6 }}
                  transition={{ type: "spring", stiffness: 280, damping: 20 }}
                  className="group relative h-full overflow-hidden rounded-3xl border border-cream/10 bg-cream/[0.04] p-7 backdrop-blur-sm"
                >
                  <div
                    className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-60"
                    style={{ backgroundColor: accent.solid }}
                  />
                  <div
                    className="flex h-14 w-14 items-center justify-center rounded-2xl"
                    style={{ backgroundColor: accent.solid, color: accent.text }}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 font-display text-2xl">{e.title}</h3>
                  <p className="mt-2 text-pretty leading-relaxed text-cream/70">{e.blurb}</p>
                </motion.div>
              </Reveal>
            );
          })}
        </div>
      </div>

      {/* Marquee ribbon */}
      <div className="relative mt-20 border-y border-cream/10 py-6">
        <Marquee>
          {RIBBON.map((w, i) => (
            <span key={i} className="mx-6 flex items-center gap-6">
              <span className="font-display text-4xl text-cream/70 md:text-5xl">{w}</span>
              <span className="text-honey">✦</span>
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  );
}

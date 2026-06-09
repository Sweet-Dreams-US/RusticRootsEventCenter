import { motion } from "motion/react";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { CountUp } from "@/components/ui/CountUp";
import { asset, BRAND } from "@/lib/brand";

const STATS = [
  { to: 10, suffix: "", label: "Years of memories" },
  { to: 22, suffix: "", label: "Acres of countryside" },
  { to: 1500, suffix: "+", label: "Grapevines planted" },
  { to: 120, suffix: "+", label: "Celebrations hosted" },
];

export function Story() {
  return (
    <section id="story" className="relative overflow-hidden bg-cream py-24 md:py-32">
      {/* faint vineyard-row lines in the background */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, var(--color-espresso) 0 1px, transparent 1px 64px)",
        }}
      />

      <div className="wrap relative grid items-center gap-14 lg:grid-cols-[1fr_1.05fr]">
        {/* Text column */}
        <div>
          <Reveal>
            <span className="font-script text-3xl text-clay">ten years in the making</span>
          </Reveal>
          <Reveal delay={0.05}>
            <span className="eyebrow mt-3 flex items-center gap-3 text-gold">
              <span className="h-px w-8 bg-current opacity-60" /> Our Story
            </span>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="mt-4 display-md text-balance">
              A place where friends <span className="italic text-wine">become family.</span>
            </h2>
          </Reveal>

          <div className="mt-6 space-y-4 text-pretty text-lg leading-relaxed text-espresso/85">
            <Reveal delay={0.16}>
              <p>
                In 2016, the Byler family planted their first vines on this quiet stretch of County
                Road 35. For ten years, {BRAND.legacy.split(" & ")[0]} poured more than wine — it
                poured stories, music on the lawn, and a thousand reasons to gather.
              </p>
            </Reveal>
            <Reveal delay={0.22}>
              <p>
                As the winery pours its final glass, the land isn't going quiet — it's growing into
                something new.{" "}
                <strong className="font-semibold text-ink">Rustic Roots</strong> carries the same
                soul forward: the pond at golden hour, the rows of vines, the porch where
                conversations linger — now devoted entirely to your celebrations.
              </p>
            </Reveal>
          </div>

          {/* signature */}
          <Reveal delay={0.3}>
            <div className="mt-8 flex items-center gap-4">
              <span className="font-script text-4xl text-wine">The Byler Family</span>
              <span className="h-px flex-1 bg-sand" />
              <span className="eyebrow text-espresso/50">Est. {BRAND.established}</span>
            </div>
          </Reveal>
        </div>

        {/* Image column — overlapping editorial layout */}
        <div className="relative mx-auto w-full max-w-xl">
          <Reveal delay={0.1} blur>
            <Photo
              src={asset("img/story-barn.webp")}
              alt="The restored timber barn at twilight"
              accent="wine"
              className="aspect-[4/3] w-full rounded-3xl shadow-lift"
            />
          </Reveal>

          <motion.div
            initial={{ opacity: 0, y: 30, rotate: -4 }}
            whileInView={{ opacity: 1, y: 0, rotate: -4 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="absolute -bottom-12 -left-8 w-40 sm:w-52"
          >
            <Photo
              src={asset("img/story-vines.webp")}
              alt="Grapevines in golden light"
              accent="sage"
              className="aspect-[3/4] w-full rounded-2xl border-4 border-cream shadow-lift"
            />
          </motion.div>

          {/* floating seal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="anim-float absolute -right-5 -top-7 flex h-24 w-24 flex-col items-center justify-center rounded-full bg-wine text-center text-cream shadow-lift"
          >
            <span className="font-display text-2xl leading-none">Est.</span>
            <span className="font-display text-2xl leading-none">2016</span>
          </motion.div>
        </div>
      </div>

      {/* Stats band */}
      <div className="wrap relative mt-24">
        <div className="grid grid-cols-2 gap-y-10 rounded-3xl border border-sand bg-bone/60 py-10 paper-grain md:grid-cols-4">
          {STATS.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08} className="px-4 text-center">
              <div className="font-display text-5xl text-wine md:text-6xl">
                <CountUp to={s.to} suffix={s.suffix} />
              </div>
              <div className="eyebrow mt-2 text-espresso/60">{s.label}</div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

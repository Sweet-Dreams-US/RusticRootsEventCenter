import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { CalendarHeart, ArrowDown, MapPin } from "lucide-react";
import { Photo } from "@/components/ui/Photo";
import { Button } from "@/components/ui/Button";
import { RevealWords } from "@/components/ui/Reveal";
import { asset, BRAND } from "@/lib/brand";
import { scrollToId } from "@/lib/scroll";

export function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yBg = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const scaleBg = useTransform(scrollYProgress, [0, 1], [1.04, 1.18]);
  const yContent = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const fade = useTransform(scrollYProgress, [0, 0.65], [1, 0]);

  return (
    <section ref={ref} id="top" className="relative h-[100svh] min-h-[640px] w-full overflow-hidden">
      {/* Parallax background */}
      <motion.div style={{ y: yBg, scale: scaleBg }} className="absolute inset-0">
        <Photo
          src={asset("img/hero.webp")}
          alt="Rustic Roots vineyard venue at golden hour"
          accent="wine"
          eager
          className="h-full w-full"
        />
      </motion.div>

      {/* Tonal overlays for legibility + mood */}
      <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/30 to-ink/45" />
      <div className="absolute inset-0 bg-gradient-to-r from-wine-deep/55 via-transparent to-plum/40 mix-blend-multiply" />

      {/* Content */}
      <motion.div
        style={{ y: yContent, opacity: fade }}
        className="wrap relative flex h-full flex-col justify-end pb-20 pt-28 text-cream md:justify-center md:pb-0"
      >
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="mb-5 flex items-center gap-3"
          >
            <span className="eyebrow text-honey">A Vineyard Venue</span>
            <span className="h-px w-10 bg-honey/60" />
            <span className="inline-flex items-center gap-1 text-[0.8rem] opacity-85">
              <MapPin className="h-3.5 w-3.5" /> {BRAND.cityState}
            </span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45, duration: 1 }}
            className="font-script text-4xl text-blush md:text-5xl"
          >
            the next chapter of Byler Lane
          </motion.p>

          <h1 className="mt-2 font-display text-[clamp(2.9rem,8.5vw,7rem)] font-light leading-[0.95] tracking-tight">
            <RevealWords text="Where roots run deep" delay={0.5} />
            <span className="mt-1 block">
              <RevealWords text="& celebrations" delay={0.9} />{" "}
              <span className="italic text-honey ink-gold">bloom</span>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.25, duration: 0.9 }}
            className="mt-7 max-w-xl text-pretty text-lg leading-relaxed text-cream/85"
          >
            After a decade of friendship in every glass, our beloved vineyard begins its next
            chapter — a countryside home for weddings, gatherings, and the moments you'll keep
            forever.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.45, duration: 0.9 }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <Button
              variant="gold"
              size="lg"
              onClick={() => scrollToId("availability")}
              iconLeft={<CalendarHeart className="h-5 w-5" />}
            >
              Check Available Dates
            </Button>
            <Button variant="outline" size="lg" onClick={() => scrollToId("spaces")}>
              Explore the Venue
            </Button>
          </motion.div>
        </div>
      </motion.div>

      {/* Floating "now booking" badge */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.7, duration: 0.7 }}
        style={{ opacity: fade }}
        className="absolute bottom-8 right-6 hidden items-center gap-2.5 rounded-full glass px-5 py-3 text-ink shadow-lift md:flex"
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-vine opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-vine" />
        </span>
        <span className="text-sm font-semibold">Now booking 2026 – 2027</span>
      </motion.div>

      {/* Scroll cue */}
      <motion.button
        onClick={() => scrollToId("story")}
        style={{ opacity: fade }}
        className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-cream/80 md:flex"
        aria-label="Scroll to explore"
      >
        <span className="eyebrow text-[0.6rem]">Scroll</span>
        <ArrowDown className="h-4 w-4 anim-bob" />
      </motion.button>
    </section>
  );
}

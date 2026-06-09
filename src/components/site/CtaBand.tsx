import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { CalendarHeart } from "lucide-react";
import { Photo } from "@/components/ui/Photo";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { asset } from "@/lib/brand";
import { scrollToId } from "@/lib/scroll";

export function CtaBand() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);

  return (
    <section ref={ref} className="relative flex h-[70vh] min-h-[460px] items-center justify-center overflow-hidden">
      <motion.div style={{ y, scale: 1.18 }} className="absolute inset-0">
        <Photo src={asset("img/cta-sunset.webp")} alt="Vineyard at sunset" accent="ember" className="h-full w-full" />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/45 to-ink/55" />

      <div className="wrap relative text-center text-cream">
        <Reveal>
          <span className="font-script text-4xl text-honey md:text-5xl">your story starts here</span>
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="mx-auto mt-3 max-w-3xl font-display text-[clamp(2.4rem,6vw,5rem)] font-light leading-[0.98]">
            Let's find <span className="italic">your</span> date.
          </h2>
        </Reveal>
        <Reveal delay={0.2}>
          <p className="mx-auto mt-5 max-w-xl text-lg text-cream/85">
            The calendar is open and the vines are waiting. Come see what the next chapter could look
            like for you.
          </p>
        </Reveal>
        <Reveal delay={0.3}>
          <div className="mt-8">
            <Button
              variant="gold"
              size="lg"
              onClick={() => scrollToId("availability")}
              iconLeft={<CalendarHeart className="h-5 w-5" />}
            >
              Check Available Dates
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

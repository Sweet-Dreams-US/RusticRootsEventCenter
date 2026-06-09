import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/site/SectionHeader";
import { asset } from "@/lib/brand";
import { cn } from "@/lib/cn";

interface Tile {
  src: string;
  alt: string;
  caption: string;
  accent: string;
  aspect: string;
}

const TILES: Tile[] = [
  { src: asset("img/gallery-archway.webp"), alt: "Floral ceremony arch", caption: "Ceremony florals", accent: "wine", aspect: "aspect-[3/4]" },
  { src: asset("img/gallery-tablescape.webp"), alt: "Reception tablescape", caption: "Reception details", accent: "gold", aspect: "aspect-[3/4]" },
  { src: asset("img/gallery-aisle.webp"), alt: "Ceremony aisle", caption: "The long walk", accent: "sage", aspect: "aspect-[3/2]" },
  { src: asset("img/gallery-bonfire.webp"), alt: "Bonfire on the lawn", caption: "Evenings on the lawn", accent: "clay", aspect: "aspect-[3/2]" },
  { src: asset("img/space-cellar.webp"), alt: "Candlelit cellar dinner", caption: "Candlelit dinners", accent: "plum", aspect: "aspect-square" },
  { src: asset("img/gallery-bouquet.webp"), alt: "Bridal bouquet", caption: "Blooms in season", accent: "blush", aspect: "aspect-[3/4]" },
  { src: asset("img/cta-sunset.webp"), alt: "Vineyard at sunset", caption: "Golden hour, every time", accent: "ember", aspect: "aspect-[3/2]" },
  { src: asset("img/gallery-details.webp"), alt: "Wedding details flat lay", caption: "The little things", accent: "stone", aspect: "aspect-square" },
];

export function Gallery() {
  const [active, setActive] = useState<Tile | null>(null);

  return (
    <section id="gallery" className="bg-bone py-24 md:py-32">
      <div className="wrap">
        <SectionHeader
          scriptOverline="picture yourself here"
          eyebrow="The Gallery"
          title={
            <>
              A little taste of <span className="italic text-clay">golden hour.</span>
            </>
          }
          intro="Every season paints the property differently. Here's a glimpse of what your day could look like."
        />

        <div className="mt-14 columns-2 gap-4 md:columns-3 lg:columns-4 [&>*]:mb-4">
          {TILES.map((t, i) => (
            <Reveal key={t.src} delay={(i % 4) * 0.06} className="break-inside-avoid">
              <button
                onClick={() => setActive(t)}
                className="group relative block w-full overflow-hidden rounded-2xl shadow-soft"
              >
                <Photo
                  src={t.src}
                  alt={t.alt}
                  accent={t.accent}
                  className={cn("w-full transition-transform duration-700 ease-out group-hover:scale-[1.06]", t.aspect)}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <span className="absolute bottom-4 left-4 translate-y-3 text-left font-display text-lg text-cream opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                  {t.caption}
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActive(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/90 p-6 backdrop-blur-md"
          >
            <button
              onClick={() => setActive(null)}
              className="absolute right-6 top-6 text-cream/80 hover:text-cream"
              aria-label="Close"
            >
              <X className="h-8 w-8" />
            </button>
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[85vh] w-full max-w-4xl overflow-hidden rounded-3xl shadow-lift"
            >
              <Photo src={active.src} alt={active.alt} accent={active.accent} className="max-h-[85vh] w-full" imgClassName="!relative !h-auto" />
              <div className="bg-ink px-6 py-4 text-center font-script text-3xl text-honey">{active.caption}</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

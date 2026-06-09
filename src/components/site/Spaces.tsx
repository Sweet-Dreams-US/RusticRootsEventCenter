import { Users, Check, ArrowRight } from "lucide-react";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/site/SectionHeader";
import { Button } from "@/components/ui/Button";
import { ACCENTS, cn, accentGradient } from "@/lib/cn";
import { SPACES } from "@/data/seed";
import { scrollToId } from "@/lib/scroll";
import type { VenueSpace } from "@/lib/types";

function SpaceRow({ space, index }: { space: VenueSpace; index: number }) {
  const accent = ACCENTS[space.accent] ?? ACCENTS.wine;
  const dark = accent.text !== "#241319";
  const imageRight = index % 2 === 1;

  return (
    <Reveal y={40} className="w-full">
      <article
        className={cn(
          "grid overflow-hidden rounded-[2rem] shadow-lift md:grid-cols-2",
          dark ? "text-cream" : "border border-sand bg-bone text-ink",
        )}
        style={dark ? { backgroundImage: accentGradient(space.accent, 155) } : undefined}
      >
        {/* Image */}
        <div className={cn("relative min-h-[320px]", imageRight && "md:order-2")}>
          <Photo src={space.image} alt={space.name} accent={space.accent} className="absolute inset-0 h-full w-full" />
          <span className="absolute left-5 top-5 rounded-full bg-ink/40 px-3 py-1 text-xs font-semibold text-cream backdrop-blur">
            {String(index + 1).padStart(2, "0")} / {String(SPACES.length).padStart(2, "0")}
          </span>
        </div>

        {/* Content */}
        <div className="flex flex-col justify-center gap-5 p-8 md:p-12">
          <div>
            <span className={cn("eyebrow", dark ? "text-honey" : "text-clay")}>{space.kicker}</span>
            <h3 className="mt-2 font-display text-4xl md:text-5xl">{space.name}</h3>
          </div>

          <p className={cn("max-w-md text-pretty leading-relaxed", dark ? "text-cream/85" : "text-espresso/80")}>
            {space.description}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold",
                dark ? "bg-cream/15 text-cream" : "bg-wine/10 text-wine",
              )}
            >
              <Users className="h-4 w-4" /> Up to {space.capacity} guests
            </span>
          </div>

          <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {space.features.map((f) => (
              <li key={f} className="flex items-center gap-2 text-sm">
                <Check className={cn("h-4 w-4 shrink-0", dark ? "text-honey" : "text-vine")} />
                <span className={dark ? "text-cream/85" : "text-espresso/80"}>{f}</span>
              </li>
            ))}
          </ul>

          <div className="pt-2">
            <Button
              variant={dark ? "cream" : "primary"}
              size="md"
              onClick={() => scrollToId("availability")}
              iconRight={<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />}
            >
              Check this space
            </Button>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

export function Spaces() {
  return (
    <section id="spaces" className="bg-cream py-24 md:py-32">
      <div className="wrap">
        <SectionHeader
          scriptOverline="room to gather"
          eyebrow="The Spaces"
          title={
            <>
              Five settings, <span className="italic text-clay">one unforgettable</span> property.
            </>
          }
          intro="From a soaring timber barn to a candlelit cellar, every corner of Rustic Roots is ready to be the backdrop of your story."
        />

        <div className="mt-16 flex flex-col gap-10">
          {SPACES.map((space, i) => (
            <SpaceRow key={space.id} space={space} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

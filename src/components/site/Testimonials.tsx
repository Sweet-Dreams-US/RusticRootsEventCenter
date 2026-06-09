import { Star, Quote } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/site/SectionHeader";
import { cn } from "@/lib/cn";

interface T {
  quote: string;
  name: string;
  detail: string;
  accent: string;
  featured?: boolean;
}

const TESTIMONIALS: T[] = [
  {
    quote:
      "We toured five venues and cried at this one. The barn at golden hour is pure magic — six months later our guests are still talking about it.",
    name: "Gianna & Marco Russo",
    detail: "Married May 2026 · The Vine Hall",
    accent: "wine",
    featured: true,
  },
  {
    quote:
      "We hosted our company retreat here and it felt like a true getaway. The team handled every detail so we could just be present.",
    name: "Devon Carter",
    detail: "Summit Tech Co.",
    accent: "gold",
  },
  {
    quote:
      "Ten years of memories as a winery — and now they're helping us make brand-new ones. Rachel and the team treat you like family.",
    name: "Brooke Patterson",
    detail: "Married April 2026 · The Pergola",
    accent: "sage",
  },
];

export function Testimonials() {
  return (
    <section className="bg-cream py-24 md:py-32">
      <div className="wrap">
        <SectionHeader
          scriptOverline="kind words"
          eyebrow="Loved by our couples"
          title={
            <>
              Don't just take <span className="italic text-clay">our word for it.</span>
            </>
          }
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.1} className={cn(t.featured && "lg:col-span-1 lg:row-span-1")}>
              <figure
                className={cn(
                  "flex h-full flex-col justify-between rounded-3xl border border-sand bg-bone p-8 shadow-soft transition-transform duration-300 hover:-translate-y-1",
                  t.featured && "bg-gradient-to-br from-wine to-wine-deep text-cream",
                )}
              >
                <div>
                  <Quote className={cn("h-9 w-9", t.featured ? "text-honey" : "text-clay/40")} />
                  <blockquote
                    className={cn(
                      "mt-4 text-pretty font-display text-xl leading-snug md:text-2xl",
                      !t.featured && "text-ink",
                    )}
                  >
                    "{t.quote}"
                  </blockquote>
                </div>
                <figcaption className="mt-7">
                  <div className="mb-2 flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, s) => (
                      <Star key={s} className={cn("h-4 w-4 fill-current", t.featured ? "text-honey" : "text-gold")} />
                    ))}
                  </div>
                  <div className={cn("font-semibold", t.featured ? "text-cream" : "text-ink")}>{t.name}</div>
                  <div className={cn("text-sm", t.featured ? "text-cream/70" : "text-espresso/60")}>{t.detail}</div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

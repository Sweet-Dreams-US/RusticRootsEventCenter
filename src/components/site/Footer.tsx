import { Link } from "react-router-dom";
import { MapPin, Phone, Mail, ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { BRAND } from "@/lib/brand";
import { scrollToId } from "@/lib/scroll";

// lucide v1 dropped brand glyphs, so we own our social icons as SVG.
function Instagram(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}
function Facebook(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4z" />
    </svg>
  );
}

const NAV = [
  { label: "Our Story", id: "story" },
  { label: "The Spaces", id: "spaces" },
  { label: "Celebrations", id: "experiences" },
  { label: "Gallery", id: "gallery" },
  { label: "Availability", id: "availability" },
  { label: "Request a Date", id: "book" },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-ink text-cream">
      <div className="paper-grain absolute inset-0 opacity-[0.15] mix-blend-overlay" />
      <div className="wrap relative grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr] md:py-20">
        {/* Brand */}
        <div>
          <Logo tagline />
          <p className="mt-5 max-w-xs text-pretty leading-relaxed text-cream/65">
            A countryside vineyard venue for weddings and celebrations — the next chapter of {BRAND.legacy}.
          </p>
          <div className="mt-6 flex gap-3">
            <a
              href={BRAND.social.instagram}
              target="_blank"
              rel="noreferrer"
              className="grid h-10 w-10 place-items-center rounded-full border border-cream/15 transition hover:bg-cream hover:text-ink"
              aria-label="Instagram"
            >
              <Instagram className="h-4 w-4" />
            </a>
            <a
              href={BRAND.social.facebook}
              target="_blank"
              rel="noreferrer"
              className="grid h-10 w-10 place-items-center rounded-full border border-cream/15 transition hover:bg-cream hover:text-ink"
              aria-label="Facebook"
            >
              <Facebook className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Explore */}
        <div>
          <h4 className="eyebrow mb-5 text-honey">Explore</h4>
          <ul className="space-y-3">
            {NAV.map((n) => (
              <li key={n.id}>
                <button onClick={() => scrollToId(n.id)} className="uline text-cream/75 hover:text-cream">
                  {n.label}
                </button>
              </li>
            ))}
            <li>
              <Link to="/portal" className="inline-flex items-center gap-1 text-cream/75 hover:text-cream">
                Staff &amp; Manager Portal <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </li>
          </ul>
        </div>

        {/* Visit */}
        <div>
          <h4 className="eyebrow mb-5 text-honey">Visit &amp; Contact</h4>
          <ul className="space-y-4 text-cream/75">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
              <span>
                {BRAND.address}
                <br />
                {BRAND.city}, {BRAND.state} {BRAND.zip}
              </span>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
              <a href={BRAND.phoneHref} className="uline">
                {BRAND.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
              <a href={BRAND.emailHref} className="uline">
                {BRAND.email}
              </a>
            </li>
          </ul>
          <div className="mt-6">
            <h4 className="eyebrow mb-2 text-honey/80">Tours</h4>
            <p className="text-sm text-cream/60">Thursday – Sunday, by appointment</p>
          </div>
        </div>
      </div>

      <div className="relative border-t border-cream/10">
        <div className="wrap flex flex-col items-center justify-between gap-3 py-6 text-sm text-cream/50 md:flex-row">
          <p>
            © {BRAND.rebrandYear} {BRAND.fullName}. Formerly {BRAND.legacy}.
          </p>
          <p className="font-script text-xl text-cream/40">where roots run deep</p>
        </div>
      </div>
    </footer>
  );
}

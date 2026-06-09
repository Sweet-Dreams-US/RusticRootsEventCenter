import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X, CalendarHeart, ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { scrollToId } from "@/lib/scroll";

const LINKS = [
  { label: "Our Story", id: "story" },
  { label: "The Spaces", id: "spaces" },
  { label: "Celebrations", id: "experiences" },
  { label: "Gallery", id: "gallery" },
  { label: "Availability", id: "availability" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (id: string) => {
    setOpen(false);
    scrollToId(id);
  };

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          scrolled
            ? "bg-cream/90 text-ink shadow-[0_1px_0_rgba(74,51,40,0.12)] backdrop-blur-xl"
            : "bg-transparent text-cream",
        )}
      >
        <nav className="wrap flex h-[68px] items-center justify-between">
          <button onClick={() => go("top")} className="transition-opacity hover:opacity-80">
            <Logo />
          </button>

          <div className="hidden items-center gap-8 lg:flex">
            {LINKS.map((l) => (
              <button
                key={l.id}
                onClick={() => go(l.id)}
                className="uline text-[0.82rem] font-medium tracking-wide"
              >
                {l.label}
              </button>
            ))}
          </div>

          <div className="hidden items-center gap-3 lg:flex">
            <Link
              to="/portal"
              className="uline flex items-center gap-1 text-[0.78rem] font-semibold opacity-80 hover:opacity-100"
            >
              Staff Portal <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <Button
              size="sm"
              variant={scrolled ? "primary" : "gold"}
              onClick={() => go("availability")}
              iconLeft={<CalendarHeart className="h-4 w-4" />}
            >
              Check Dates
            </Button>
          </div>

          <button
            className="lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-6 w-6" />
          </button>
        </nav>
      </motion.header>

      {/* Mobile overlay menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-ink/95 text-cream backdrop-blur-md lg:hidden"
          >
            <div className="wrap flex h-[68px] items-center justify-between">
              <Logo />
              <button onClick={() => setOpen(false)} aria-label="Close menu">
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="wrap flex flex-col gap-2 pt-10">
              {LINKS.map((l, i) => (
                <motion.button
                  key={l.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.06 * i + 0.1 }}
                  onClick={() => go(l.id)}
                  className="border-b border-cream/15 py-4 text-left font-display text-3xl"
                >
                  {l.label}
                </motion.button>
              ))}
              <div className="mt-8 flex flex-col gap-3">
                <Button variant="gold" size="lg" onClick={() => go("availability")} full>
                  Check Available Dates
                </Button>
                <Link
                  to="/portal"
                  onClick={() => setOpen(false)}
                  className="text-center text-sm opacity-70"
                >
                  Open the Staff &amp; Manager Portal →
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

import { useState } from "react";
import { Navbar } from "@/components/site/Navbar";
import { Hero } from "@/components/site/Hero";
import { Story } from "@/components/site/Story";
import { Spaces } from "@/components/site/Spaces";
import { Experiences } from "@/components/site/Experiences";
import { Gallery } from "@/components/site/Gallery";
import { Availability } from "@/components/site/Availability";
import { Booking } from "@/components/site/Booking";
import { Testimonials } from "@/components/site/Testimonials";
import { CtaBand } from "@/components/site/CtaBand";
import { Footer } from "@/components/site/Footer";

export default function Landing() {
  // The date picked on the availability calendar flows into the booking form.
  const [bookingDate, setBookingDate] = useState<string | null>(null);

  return (
    <div className="grain">
      <Navbar />
      <main>
        <Hero />
        <Story />
        <Spaces />
        <Experiences />
        <Gallery />
        <Availability selected={bookingDate} onPick={setBookingDate} />
        <Booking presetDate={bookingDate} />
        <Testimonials />
        <CtaBand />
      </main>
      <Footer />
    </div>
  );
}

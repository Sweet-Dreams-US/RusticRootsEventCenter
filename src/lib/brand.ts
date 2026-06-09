// Central brand facts for Rustic Roots — the vineyard's next chapter.
// Heritage: formerly Byler Lane Winery & Event Center (est. 2016), Auburn, Indiana.

export const BRAND = {
  name: "Rustic Roots",
  fullName: "Rustic Roots Vineyard Venue",
  legacy: "Byler Lane Winery & Event Center",
  established: 2016,
  rebrandYear: 2026,
  yearsOfMemories: 2026 - 2016,

  tagline: "Where roots run deep & celebrations bloom",
  pitch:
    "A countryside vineyard venue for weddings, gatherings, and the moments worth remembering.",

  address: "5858 County Road 35",
  city: "Auburn",
  state: "Indiana",
  stateAbbr: "IN",
  zip: "46706",
  get cityState() {
    return `${this.city}, ${this.stateAbbr}`;
  },

  phone: "(260) 920-4377",
  phoneHref: "tel:+12609204377",
  email: "hello@rusticrootsvenue.com",
  emailHref: "mailto:hello@rusticrootsvenue.com",

  acres: 22,
  vines: 1500,

  social: {
    instagram: "https://instagram.com",
    facebook: "https://facebook.com",
    pinterest: "https://pinterest.com",
  },

  hours: [
    { day: "Monday", value: "By appointment" },
    { day: "Tuesday", value: "By appointment" },
    { day: "Wednesday", value: "Closed" },
    { day: "Thursday", value: "Tours 12 – 6pm" },
    { day: "Friday", value: "Tours 12 – 7pm" },
    { day: "Saturday", value: "Events & tours" },
    { day: "Sunday", value: "Events & tours" },
  ],
} as const;

// Resolve a public asset path respecting Vite's base (works in dev "/" and on Pages "/PersonalBudget/").
export const asset = (p: string) =>
  `${import.meta.env.BASE_URL}${p.replace(/^\//, "")}`;

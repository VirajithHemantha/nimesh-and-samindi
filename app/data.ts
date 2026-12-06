// All invitation content lives here — edit this file to personalise the template.

export const C = {
  bg: "#FBF8F1",
  ink: "#3A4039",
  green: "#4A6151",
  greenDark: "#2F4137",
  greenMid: "#587261",
  greenDeep: "#3E5341",
  sage: "#8FA58B",
  gold: "#C7A24B",
  goldLight: "#D8BE84",
  muted: "#79817A",
  card: "#FFFDF8",
  cream: "#F6EFDD",
};

export const F = {
  body: 'var(--font-sn-body), "Cormorant Garamond", Georgia, serif',
  script: 'var(--font-mea), "Mea Culpa", cursive',
  sans: 'var(--font-montserrat), "Montserrat", sans-serif',
  deco: 'var(--font-cinzel-decorative), "Cinzel Decorative", serif',
  serif: 'var(--font-serif), "Playfair Display", serif',
  marcellus: 'var(--font-marcellus), "Marcellus", serif',
};

export const invitation = {
  groom: "Nimesh",
  bride: "Samindi",
  initials: ["N", "S"] as const,
  groomFather: "Mr. Indika Kodithuwakku",
  brideFather: "Mr. Tharanga Roshan",
  // ISO date-time with Sri Lanka offset — drives the countdown & calendar links
  weddingStart: "2027-01-28T09:00:00+05:30",
  weddingEnd: "2027-01-28T17:00:00+05:30",
  dateLong: "Thursday, January 28, 2027",
  dateShort: "28 . 01 . 27",
  rsvpBy: "Kindly respond by the 10th of January 2027",
  maxGuests: 4,

  // Photos (set to null to show the "Your photo" placeholder)
  heroPhoto: "/photos/couple.webp" as string | null,
  storyPhoto: "/photos/story.webp" as string | null,

  events: [
    { icon: "rings", title: "WEDDING CELEBRATION", time: "9:00 AM – 5:00 PM", place: "Tamarind Moon Hotel", detail: "Tamarindmoon, Aluthgoda, Dickwella" },
  ],

  dressCode: {
    title: "Formal / Traditional",
    text: "Sarees, osariyas and suits in soft sage, olive green, ivory or gold would be lovely.",
    palette: ["#4A6151", "#8FA58B", "#F8F3EA", "#D8BE84", "#C7A24B"],
  },

  venue: {
    name: "Tamarind Moon Hotel",
    address: "Tamarindmoon, Aluthgoda, Dickwella, Sri Lanka",
  },
};

/** "Nimesh & Samindi" — the order the couple is introduced in. */
export const coupleNames = `${invitation.groom} & ${invitation.bride}`;

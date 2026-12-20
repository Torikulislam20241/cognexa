// Site-wide config — lab name, contact, socials, and nav.

export const site = {
  name: "Cognexa",
  fullName: "Cognexa — AI Research & Innovation Lab",
  short: "AI Research & Innovation Lab",
  tagline: "Pushing the boundaries of AI to solve real-world problems.",
  motto: "[Your lab motto here]",

  email: "info@cognexa.com",

  // Applications from the Open Positions form are emailed to THIS address.
  // Powered by FormSubmit (https://formsubmit.co) — no backend needed.
  // 1) Change this to your real email.
  // 2) The FIRST time someone submits, FormSubmit emails you a one-time
  //    activation link — click it once and all future submissions arrive.
  applyRecipient: "your-email@example.com",

  phone: "[+880 0000 000000]",
  phoneHref: "+8800000000000",
  address: [
    "IUBAT — International University of Business Agriculture and Technology",
    "4 Embankment Drive Road, Sector 10, Uttara,",
    "Dhaka 1230, Bangladesh",
  ],
  mapEmbed: "https://www.google.com/maps?q=IUBAT+Uttara+Dhaka&output=embed",

  socials: [
    { label: "LinkedIn", href: "#", icon: "linkedin" },
    { label: "Facebook", href: "#", icon: "facebook" },
  ],
};

// Primary navigation. (Research lives in source for future use — not linked.)
export const navLinks = [
  { to: "/", label: "Home", end: true },
  { to: "/team", label: "Team" },
  { to: "/publications", label: "Publications" },
  { to: "/open-positions", label: "Open Positions" },
  { to: "/contact", label: "Contact" },
];

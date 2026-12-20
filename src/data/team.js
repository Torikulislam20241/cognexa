const AFFIL = "[Department / Affiliation], IUBAT";

const m = (slug, group, badge, name, role, affiliation = AFFIL) => ({
  slug, group, badge, name, role, affiliation,
  links: { linkedin: "#", scholar: "#", email: "#" },
});

export const teamMembers = [
  {
    slug: "principal-investigator", group: "Principal Investigator", badge: "Principal Investigator",
    name: "[Principal Investigator Name]", role: "[Professor / Title]",
    affiliation: "[Department], IUBAT",
    photo: "/assets/img/team/pi.jpg",
    quote: "[Add the PI's mission statement or a short quote here.]",
    bio: [
      "[Short biography paragraph one — background, focus areas, and role at Cognexa.]",
      "[Short biography paragraph two — notable work, collaborations, or vision.]",
    ],
    interests: ["[Interest 1]", "[Interest 2]", "[Interest 3]"],
    links: { linkedin: "#", scholar: "#", email: "#" },
  },

  m("advisor-1", "Advisors", "Adviser", "[Advisor Name 1]", "[Role / Title]"),
  m("advisor-2", "Advisors", "Adviser", "[Advisor Name 2]", "[Role / Title]"),
  m("advisor-3", "Advisors", "Adviser", "[Advisor Name 3]", "[Role / Title]"),
  m("advisor-4", "Advisors", "Adviser", "[Advisor Name 4]", "[Role / Title]"),

  m("associate-1", "Research Associates", "Research Associate", "[Associate Name 1]", "[Role / Title]"),
  m("associate-2", "Research Associates", "Research Associate", "[Associate Name 2]", "[Role / Title]"),
  m("associate-3", "Research Associates", "Research Associate", "[Associate Name 3]", "[Role / Title]"),
  m("associate-4", "Research Associates", "Research Associate", "[Associate Name 4]", "[Role / Title]"),

  m("assistant-1", "Research Assistants", "Research Assistant", "[Assistant Name 1]", "[BSc / Role]"),
  m("assistant-2", "Research Assistants", "Research Assistant", "[Assistant Name 2]", "[BSc / Role]"),
  m("assistant-3", "Research Assistants", "Research Assistant", "[Assistant Name 3]", "[BSc / Role]"),
  m("assistant-4", "Research Assistants", "Research Assistant", "[Assistant Name 4]", "[BSc / Role]"),

  m("junior-1", "Junior Research Assistants", "Junior Research Assistant", "[Junior Name 1]", "[BSc / Role]"),
  m("junior-2", "Junior Research Assistants", "Junior Research Assistant", "[Junior Name 2]", "[BSc / Role]"),
  m("junior-3", "Junior Research Assistants", "Junior Research Assistant", "[Junior Name 3]", "[BSc / Role]"),
];

export const groupOrder = [
  "Principal Investigator",
  "Advisors",
  "Research Associates",
  "Research Assistants",
  "Junior Research Assistants",
];

export function getMember(slug) {
  return teamMembers.find((x) => x.slug === slug);
}

export function groupedTeam() {
  return groupOrder
    .map((title) => ({ title, members: teamMembers.filter((x) => x.group === title) }))
    .filter((g) => g.members.length > 0);
}

// Publications — placeholder entries. Replace with your real papers.
// Each: { year, title, authors, venue, citations, url }

export const pubStats = [
  { num: "[00]", label: "Total Publications" },
  { num: "[000]", label: "Total Citations" },
  { num: "[00]", label: "Years Active" },
  { num: "[2025]", label: "Latest Research" },
];

const p = (year, title, citations = 0) => ({
  year, title, citations, url: "#",
  authors: "[Author A], [Author B], [Author C]",
  venue: "[Journal / Conference], " + year,
});

export const publications = [
  p(2025, "[Publication title one — replace with your paper]", 0),
  p(2025, "[Publication title two — replace with your paper]", 0),
  p(2024, "[Publication title three — replace with your paper]", 0),
  p(2024, "[Publication title four — replace with your paper]", 0),
  p(2024, "[Publication title five — replace with your paper]", 0),
  p(2023, "[Publication title six — replace with your paper]", 0),
  p(2023, "[Publication title seven — replace with your paper]", 0),
  p(2022, "[Publication title eight — replace with your paper]", 0),
  p(2022, "[Publication title nine — replace with your paper]", 0),
];

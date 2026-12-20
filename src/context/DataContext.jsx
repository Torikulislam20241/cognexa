import { createContext, useCallback, useContext, useEffect, useState } from "react";

const DataContext = createContext(null);

const FALLBACK_SITE = {
  name: "Cognexa",
  fullName: "Cognexa — AI Research & Innovation Lab",
  short: "AI Research & Innovation Lab",
  established: "2023",
  locationBadge: "Since 2023 · Dhaka, Bangladesh",
  tagline: "Creating Research Pioneers — Advancing Trustworthy AI for Bangladesh & Beyond.",
  motto: "Curiosity drives us. Rigor validates us. Discovery connects us.",
  email: "info@cognexa.org",
  phone: "+880 1700 000000",
  phoneHref: "+8801700000000",
  address: ["Cognexa Research Hub, Sector 10, Uttara", "Dhaka 1230, Bangladesh"],
  mapEmbed: "https://www.google.com/maps?q=Uttara+Dhaka+Bangladesh&output=embed",
  messengerUrl: "https://m.me/",
  whatsappUrl: "https://wa.me/8801700000000",
  socials: [],
  heroSlides: [
    {
      eyebrow: "Since 2023 · Dhaka, Bangladesh",
      headline: "Creating Research Pioneers",
      sub: "Pushing the boundaries of healthcare AI, Bengali NLP, computer vision, sustainable systems, and heritage computing from Bangladesh to the global research frontier.",
    },
  ],
  heroPills: [
    { label: "Biomedical Imaging & Signal", slug: "biomedical-imaging" },
    { label: "Computer Vision & Multimodal", slug: "computer-vision" },
    { label: "Bengali NLP & LLMs", slug: "natural-language-processing" },
    { label: "Cybersecurity & Green AI", slug: "cybersecurity-networking" },
  ],
  tickerItems: ["Deep Learning", "Medical Imaging", "Large Language Models", "Computer Vision", "Bengali NLP", "Explainable AI", "Green Computing"],
  whyWeExist: { eyebrow: "Why We Exist", heading: "AI solutions for Bangladesh & beyond", sub: "", highlights: [], pillars: [] },
  advisorUniversities: [],
  visionMission: { vision: "", pillars: [] },
  leadershipMessages: [],
  hrGuidance: { heading: "Human Resource & Onboarding", intro: "", points: [] },
  ethicsStatement: { heading: "Ethics Review Mandate", intro: "", scopes: [] },
  policiesSections: [],
  recruitmentFaqs: [],
  universitiesList: [],
  wingsList: [],
};

export function DataProvider({ children }) {
  const [publicData, setPublicData] = useState({
    site: FALLBACK_SITE,
    departments: [],
    members: [],
    publications: [],
    newsEvents: [],
    positions: [],
    albums: [],
    stats: {
      totalPublications: 9,
      totalCitations: 164,
      totalResearchers: 16,
      totalDepartments: 8,
      openPositions: 4,
      yearsActive: 4,
      latestYear: 2026,
    },
  });
  const [publicLoading, setPublicLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const refreshPublic = useCallback(async () => {
    try {
      const res = await fetch("/api/public", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.site) {
        setPublicData({
          site: { ...FALLBACK_SITE, ...data.site },
          departments: data.departments || [],
          members: data.members || [],
          publications: data.publications || [],
          newsEvents: data.newsEvents || [],
          positions: data.positions || [],
          albums: data.albums || [],
          stats: data.stats || {},
        });
      }
    } catch (err) {
      console.error("Failed loading public data:", err);
    } finally {
      setPublicLoading(false);
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth", { cache: "no-store", credentials: "include" });
      if (!res.ok) {
        setUser(null);
        return null;
      }
      const data = await res.json();
      setUser(data?.authenticated ? data.user : null);
      return data?.authenticated ? data.user : null;
    } catch {
      setUser(null);
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshPublic();
    refreshAuth();
  }, [refreshPublic, refreshAuth]);

  const login = async (email, password) => {
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error || "Login failed.");
    }
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    await fetch("/api/auth", { method: "DELETE", credentials: "include" });
    setUser(null);
  };

  return (
    <DataContext.Provider
      value={{
        ...publicData,
        publicLoading,
        user,
        authLoading,
        login,
        logout,
        refreshPublic,
        refreshAuth,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used inside DataProvider");
  return ctx;
}

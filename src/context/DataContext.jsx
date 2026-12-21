import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

const DataContext = createContext(null);
const SYNC_CHANNEL = "cognexa_live_sync";
const SYNC_KEY = "cognexa_last_sync";

const FALLBACK_SITE = {
  name: "CIKI Lab",
  fullName: "CIKI Lab — Center for Intelligence, Knowledge and Innovation",
  short: "Center for Intelligence, Knowledge and Innovation",
  established: "2023",
  locationBadge: "Center for Intelligence, Knowledge and Innovation · Dhaka, Bangladesh",
  tagline: "Exploring the possibilities of intelligent computing—from understanding data to building a more sustainable future.",
  motto: "Curiosity drives us. Discovery connects us.",
  email: "info@cikilab.org",
  phone: "01332828660",
  phoneHref: "+8801332828660",
  address: ["Road-1, House#31, Block-A, Niketan", "Gulshan-1, Dhaka-1212, Bangladesh"],
  mapEmbed: "https://www.google.com/maps?q=Niketan+Gulshan+1+Dhaka+1212&output=embed",
  messengerUrl: "https://www.facebook.com/share/1FxkmjwuSK/",
  whatsappUrl: "https://wa.me/8801332828660",
  membershipPdfUrl: "/brand/ciki-membership-structure.pdf",
  membershipGrades: [
    {
      grade: "CIKI Fellow",
      eligibility: "At least one published article in a Web of Science Core Collection journal ranked Q1 in JCR or a Scopus-indexed journal ranked Q1 by CiteScore. Applicants must also demonstrate research leadership.",
      routeBadge: "WoS Q1 (JCR) or Scopus Q1 (CiteScore) + Leadership",
    },
    {
      grade: "Senior Researcher",
      eligibility: "At least one published article in a Web of Science Core Collection journal ranked Q2 or Q3 in JCR or a Scopus-indexed journal ranked Q2 or Q3 by CiteScore.",
      routeBadge: "WoS Q2/Q3 (JCR) or Scopus Q2/Q3 (CiteScore)",
    },
    {
      grade: "Researcher",
      eligibility: "At least one published article in a Scopus-indexed journal with a CiteScore quartile of Q4 or higher.",
      routeBadge: "Scopus Q4+ Journal (CiteScore)",
    },
    {
      grade: "Associate Researcher",
      eligibility: "At least one published conference paper with its own Scopus record.",
      routeBadge: "Scopus-Indexed Conference Paper",
    },
    {
      grade: "Research Trainee",
      eligibility: "Intermediate Python skills and active participation in a supervised project while learning research methods and contributing to assigned work.",
      routeBadge: "Supervised Project + Intermediate Python",
    },
  ],
  socials: [],
  heroSlides: [
    {
      eyebrow: "Centre for Intelligence, Knowledge and Innovation",
      headline: "Curiosity grows through collaboration.",
      sub: "Exploring the possibilities of intelligent computing—from understanding data to building a more sustainable future.",
    },
  ],
  heroPills: [
    { label: "Artificial Intelligence & ML", slug: "artificial-intelligence" },
    { label: "Numismatics & Heritage", slug: "numismatics-heritage-research" },
    { label: "Medical Imaging & Bio", slug: "medical-imaging" },
    { label: "Sustainable & Green AI", slug: "green-computing" },
  ],
  tickerItems: [
    "Artificial Intelligence & ML",
    "Numismatics & Heritage Research",
    "Computer Vision & Image Processing",
    "Medical Imaging & Bioinformatics",
    "Data Science & Analytics",
    "Robotics & Intelligent Systems",
    "Sustainable & Green Computing",
  ],
  whyWeExist: { eyebrow: "Why We Exist", heading: "Intelligent computing for society & heritage", sub: "", highlights: [], pillars: [] },
  advisorUniversities: [],
  visionMission: { vision: "", pillars: [] },
  leadershipMessages: [],
  hrGuidance: { heading: "Human Resource & Community Onboarding", intro: "", points: [] },
  ethicsStatement: { heading: "Research Ethics & Governance Scope", intro: "", scopes: [] },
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
      totalPublications: 3,
      totalCitations: 35,
      totalResearchers: 32,
      totalDepartments: 7,
      openPositions: 1,
      yearsActive: 1,
      latestYear: 2026,
    },
  });
  const [publicLoading, setPublicLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const lastFetchRef = useRef(0);

  const fetchPublic = useCallback(async ({ broadcast = false } = {}) => {
    try {
      lastFetchRef.current = Date.now();
      const res = await fetch(`/api/public?t=${Date.now()}`, {
        cache: "no-store",
        headers: { "Cache-Control": "no-cache" },
      });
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
      if (broadcast && typeof window !== "undefined") {
        try {
          if ("BroadcastChannel" in window) {
            const bc = new BroadcastChannel(SYNC_CHANNEL);
            bc.postMessage({ type: "sync", at: Date.now() });
            bc.close();
          }
          localStorage.setItem(SYNC_KEY, String(Date.now()));
        } catch {
          // Ignore storage/broadcast restrictions
        }
      }
    } catch (err) {
      console.error("Failed loading public data:", err);
    } finally {
      setPublicLoading(false);
    }
  }, []);

  const refreshPublic = useCallback(
    async (opts = { broadcast: true }) => fetchPublic(opts),
    [fetchPublic]
  );

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch(`/api/auth?t=${Date.now()}`, {
        cache: "no-store",
        credentials: "include",
      });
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
    fetchPublic({ broadcast: false });
    refreshAuth();
  }, [fetchPublic, refreshAuth]);

  // Real-time cross-tab & window-focus live updates
  useEffect(() => {
    if (typeof window === "undefined") return;

    const throttledRefresh = () => {
      if (Date.now() - lastFetchRef.current > 1200) {
        fetchPublic({ broadcast: false });
      }
    };

    const onFocus = () => throttledRefresh();
    const onVisibility = () => {
      if (!document.hidden) throttledRefresh();
    };
    const onStorage = (e) => {
      if (e.key === SYNC_KEY) fetchPublic({ broadcast: false });
    };

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("storage", onStorage);

    let bc = null;
    if ("BroadcastChannel" in window) {
      bc = new BroadcastChannel(SYNC_CHANNEL);
      bc.onmessage = () => fetchPublic({ broadcast: false });
    }

    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("storage", onStorage);
      bc?.close();
    };
  }, [fetchPublic]);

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

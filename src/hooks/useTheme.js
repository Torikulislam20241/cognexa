import { useEffect, useState } from "react";

// Light/dark theme with localStorage persistence. Dark is the default
// (the design is dark-first). Sets data-theme on <html> so the CSS tokens
// under :root[data-theme="light"] take over when toggled.
export function useTheme() {
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "dark";
    return localStorage.getItem("airil-theme") || "dark";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("airil-theme", theme);
  }, [theme]);

  const toggle = () => setTheme((t) => (t === "dark" ? "light" : "dark"));
  return { theme, toggle };
}

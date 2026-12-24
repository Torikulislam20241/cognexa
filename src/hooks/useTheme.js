import { useEffect } from "react";

// Site is permanently locked to the official CIKI Ivory light theme.
export function useTheme() {
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", "light");
    try {
      localStorage.removeItem("ciki-theme");
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  return { theme: "light", toggle: () => {} };
}

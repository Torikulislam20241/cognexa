import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import ChatWidget from "./ChatWidget";
import { useTheme } from "../hooks/useTheme";

export default function Layout({ children }) {
  const location = useLocation();
  const { theme, toggle } = useTheme();

  useEffect(() => {
    if (location.hash) {
      const el = document.getElementById(location.hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);

  return (
    <>
      <a href="#main" className="skip-link">Skip to main content</a>
      <Navbar theme={theme} onToggleTheme={toggle} />
      <main id="main">{children}</main>
      <Footer />
      <ChatWidget />
    </>
  );
}

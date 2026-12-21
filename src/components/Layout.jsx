import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import ChatWidget from "./ChatWidget";
import { useTheme } from "../hooks/useTheme";
import { useData } from "../context/DataContext";

export default function Layout({ children }) {
  const location = useLocation();
  const { theme, toggle } = useTheme();
  const { publicLoading } = useData();

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo(0, 0);
      return;
    }

    const id = location.hash.slice(1);
    let attempts = 0;
    let timerId = null;

    const tryScroll = () => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      attempts += 1;
      if (attempts < 10) {
        timerId = window.setTimeout(tryScroll, 80);
      }
    };

    tryScroll();
    return () => {
      if (timerId) window.clearTimeout(timerId);
    };
  }, [location.pathname, location.hash, publicLoading]);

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

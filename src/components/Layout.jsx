import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { useTheme } from "../hooks/useTheme";

// App shell: skip link + navbar (with theme toggle) + <main> + footer.
// Handles scroll on navigation and scroll-reveal for .reveal elements.
export default function Layout({ children }) {
  const location = useLocation();
  const { theme, toggle } = useTheme();

  useEffect(() => {
    if (location.hash) {
      const el = document.getElementById(location.hash.slice(1));
      if (el) { el.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    }
    window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const els = document.querySelectorAll(".reveal:not(.in-view)");
    if (!("IntersectionObserver" in window) || els.length === 0) {
      els.forEach((el) => el.classList.add("in-view"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in-view"); io.unobserve(e.target); } });
    }, { threshold: 0.1 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [location.pathname]);

  return (
    <>
      <a href="#main" className="skip-link">Skip to main content</a>
      <Navbar theme={theme} onToggleTheme={toggle} />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}

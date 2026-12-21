import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import usePageMeta from "../hooks/usePageMeta";

export default function NotFound() {
  usePageMeta("404 Not Found", "The requested page does not exist on CIKI Lab.");

  return (
    <section className="band">
      <div className="site-container" style={{ textAlign: "center", paddingBlock: "4rem" }}>
        <span className="eyebrow">404 Error</span>
        <h1 style={{ fontSize: "clamp(2.5rem, 6vw, 4.5rem)" }}>Page Not Found</h1>
        <p className="muted" style={{ maxWidth: "46ch", margin: "0 auto 1.75rem" }}>
          The page you are looking for may have moved or does not exist.
        </p>
        <Link to="/" className="btn btn--primary">
          <ArrowLeft size={16} /> Return to CIKI Lab Home
        </Link>
      </div>
    </section>
  );
}

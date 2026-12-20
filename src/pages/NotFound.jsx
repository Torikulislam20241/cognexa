import { Link } from "react-router-dom";
import usePageMeta from "../hooks/usePageMeta";
import Icon from "../components/Icon";

export default function NotFound() {
  usePageMeta("Page Not Found", "The page you were looking for could not be found.");
  return (
    <section className="section">
      <div className="container text-center" style={{ padding: "60px 0" }}>
        <span className="badge badge--muted">404</span>
        <h1 style={{ marginTop: 16 }}>Page not found</h1>
        <p className="lead">The page you were looking for doesn't exist or may have moved.</p>
        <Link to="/" className="btn btn--primary" style={{ marginTop: 12 }}>
          <Icon name="arrowLeft" size={18} /> Back to Home
        </Link>
      </div>
    </section>
  );
}

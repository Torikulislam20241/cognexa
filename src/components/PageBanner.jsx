import { Link } from "react-router-dom";

// Small inner-page hero: title + optional subtitle + breadcrumb.
// `crumbs` is an array like: [{label:"Home", to:"/"}, {label:"Team"}]
// The last crumb (no `to`) is rendered as the current page.
export default function PageBanner({ title, subtitle, crumbs = [] }) {
  return (
    <section className="page-banner">
      <div className="container">
        {crumbs.length > 0 && (
          <nav className="breadcrumb" aria-label="Breadcrumb">
            {crumbs.map((c, i) => {
              const last = i === crumbs.length - 1;
              return (
                <span key={i}>
                  {c.to && !last ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
                  {!last && <span aria-hidden="true"> / </span>}
                </span>
              );
            })}
          </nav>
        )}
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </section>
  );
}

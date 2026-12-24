import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, BookOpen, ExternalLink, Minus, Plus } from "lucide-react";
import usePageMeta from "../hooks/usePageMeta";
import { useData } from "../context/DataContext";

const DEFAULT_PUBLICATION_YEARS = [2026, 2025];

const PUB_CATEGORIES = [
  { key: "JOURNAL", label: "Journal Papers" },
  { key: "BOOK_CHAPTER", label: "Book Chapters" },
  { key: "CONFERENCE", label: "Conference Papers" },
];

function normalizeCategory(pubType = "") {
  const upper = String(pubType).toUpperCase().trim();
  if (upper.includes("BOOK")) return "BOOK_CHAPTER";
  if (upper.includes("CONF") || upper.includes("PROC")) return "CONFERENCE";
  if (upper.includes("PATENT")) return "PATENT";
  return "JOURNAL";
}

function formatAuthors(authors = []) {
  const list = Array.isArray(authors) ? authors.filter(Boolean) : [];
  if (list.length === 0) return "CIKI Lab Researchers";
  if (list.length === 1) return list[0];
  if (list.length === 2) return `${list[0]} and ${list[1]}`;
  return `${list.slice(0, -1).join(", ")}, and ${list[list.length - 1]}`;
}

export function PublicationsPage() {
  const { publications, publicLoading } = useData();
  usePageMeta(
    "Publications",
    "Peer-reviewed journal articles, book chapters, and conference papers by CIKI Lab researchers."
  );

  const years = useMemo(() => {
    const dbYears = publications
      .map((p) => Number(p.year))
      .filter((y) => Number.isFinite(y) && y > 0);
    return Array.from(new Set([...DEFAULT_PUBLICATION_YEARS, ...dbYears])).sort((a, b) => b - a);
  }, [publications]);

  const [openYears, setOpenYears] = useState(() => ({ 2026: true }));
  const [activeTabByYear, setActiveTabByYear] = useState({});

  const toggleYear = (yr) => {
    setOpenYears((prev) => ({ ...prev, [yr]: !prev[yr] }));
  };

  const getTab = (yr) => activeTabByYear[yr] || "JOURNAL";
  const setTab = (yr, key) => {
    setActiveTabByYear((prev) => ({ ...prev, [yr]: key }));
  };

  return (
    <>
      <section className="page-header">
        <div className="site-container">
          <span className="eyebrow">Scholarly Output</span>
          <h1>Publications</h1>
          <p className="section-lead">
            Explore peer-reviewed journal articles, book chapters, and conference papers from CIKI Lab researchers and international collaborators.
          </p>
        </div>
      </section>

      <section className="band">
        <div className="site-container">
          <div className="section-head--center" style={{ marginBottom: "2rem" }}>
            <h2 className="amirl-pub-heading">
              <span>PUBLISHED </span>
              <span className="amirl-heading-accent">ARTICLES</span>
            </h2>
            <div className="amirl-rule-dot" aria-hidden="true">
              <span />
            </div>
          </div>

          {publicLoading ? (
            <div className="card" style={{ padding: "2rem", textAlign: "center" }}>
              Loading publications archive...
            </div>
          ) : (
            <div className="amirl-pub-accordions">
              {years.map((yr) => {
                const yearItems = publications.filter((p) => Number(p.year) === yr);
                const hasPatents = yearItems.some((p) => normalizeCategory(p.pub_type) === "PATENT");
                const tabs = hasPatents
                  ? [...PUB_CATEGORIES, { key: "PATENT", label: "Patents" }]
                  : PUB_CATEGORIES;
                const activeKey = tabs.some((t) => t.key === getTab(yr)) ? getTab(yr) : "JOURNAL";
                const visibleItems = yearItems.filter(
                  (p) => normalizeCategory(p.pub_type) === activeKey
                );
                const isOpen = Boolean(openYears[yr]);

                return (
                  <div key={yr} className={`amirl-pub-year${isOpen ? " is-open" : ""}`}>
                    <button
                      type="button"
                      className="amirl-pub-year__head"
                      aria-expanded={isOpen}
                      onClick={() => toggleYear(yr)}
                    >
                      <span>{yr}</span>
                      <span className="amirl-pub-year__icon" aria-hidden="true">
                        {isOpen ? <Minus size={18} /> : <Plus size={18} />}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="amirl-pub-panel">
                        <div className="amirl-pub-tabs" role="tablist" aria-label={`${yr} publication categories`}>
                          {tabs.map((tab) => {
                            const count = yearItems.filter(
                              (p) => normalizeCategory(p.pub_type) === tab.key
                            ).length;
                            const active = activeKey === tab.key;
                            return (
                              <button
                                key={tab.key}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                className={`amirl-pub-tab${active ? " is-active" : ""}`}
                                onClick={() => setTab(yr, tab.key)}
                              >
                                <span>{tab.label}</span>
                                {count > 0 && <span className="amirl-pub-tab__count">{count}</span>}
                              </button>
                            );
                          })}
                        </div>

                        <div className="amirl-pub-body" role="tabpanel">
                          {visibleItems.length > 0 ? (
                            <ol className="amirl-pub-list">
                              {visibleItems.map((p) => (
                                <li key={p.slug} className="amirl-pub-item">
                                  <div className="amirl-pub-item__citation">
                                    <span>{formatAuthors(p.authors)} ({p.year}). </span>
                                    <Link to={`/publications/${p.slug}`} className="amirl-pub-item__title">
                                      {p.title}
                                    </Link>
                                    {p.venue && (
                                      <span className="amirl-pub-item__venue">. <em>{p.venue}</em>.</span>
                                    )}
                                  </div>
                                  <div className="amirl-pub-item__meta">
                                    {p.status && (
                                      <span className={`badge ${p.status === "Published online" ? "badge--emerald" : "badge--muted"}`}>
                                        {p.status}
                                      </span>
                                    )}
                                    {Number(p.citations) > 0 && (
                                      <span className="badge badge--muted">{p.citations} citations</span>
                                    )}
                                    <Link to={`/publications/${p.slug}`} className="btn--link amirl-pub-item__link">
                                      Abstract &amp; Details
                                    </Link>
                                    {p.doi_url && (
                                      <a
                                        href={p.doi_url}
                                        target="_blank"
                                        rel="noreferrer noopener"
                                        className="btn--link amirl-pub-item__link"
                                      >
                                        View Paper <ExternalLink size={13} />
                                      </a>
                                    )}
                                  </div>
                                </li>
                              ))}
                            </ol>
                          ) : (
                            <p className="amirl-pub-empty">No publications in this category.</p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export function PublicationDetailPage() {
  const { slug } = useParams();
  const { publications, members, departments } = useData();
  const pub = publications.find((p) => p.slug === slug);

  usePageMeta(pub?.title || "Publication", pub?.abstract || "CIKI Lab publication record.");

  if (!pub) {
    return (
      <section className="band">
        <div className="site-container">
          <h2>Publication not found</h2>
          <Link to="/publications" className="btn btn--ghost btn--sm"><ArrowLeft size={15} /> Back to Publications</Link>
        </div>
      </section>
    );
  }

  const linkedAuthors = (pub.author_slugs || [])
    .map((s) => members.find((m) => m.slug === s))
    .filter(Boolean);
  const linkedDepts = (pub.department_slugs || [])
    .map((s) => departments.find((d) => d.slug === s))
    .filter(Boolean);

  return (
    <>
      <section className="page-header">
        <div className="site-container">
          <Link to="/publications" className="btn--link" style={{ marginBottom: "0.85rem" }}>
            <ArrowLeft size={15} /> All Publications &amp; Patents
          </Link>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.8rem" }}>
            <span className="badge">{pub.pub_type.replace("_", " ")}</span>
            <span className="badge badge--emerald">{pub.status}</span>
            <span className="badge badge--muted">{pub.year}</span>
            <span className="badge badge--muted">{pub.citations || 0} citations</span>
          </div>
          <h1 style={{ fontSize: "clamp(1.65rem, 3vw, 2.5rem)", maxWidth: "42ch" }}>{pub.title}</h1>
          <p className="muted" style={{ margin: "0.5rem 0 0" }}>{pub.venue}</p>
        </div>
      </section>

      <section className="band">
        <div className="site-container split-36">
          <div style={{ display: "grid", gap: "1.25rem" }}>
            <div className="card">
              <span className="eyebrow">Authors (CIKI Lab)</span>
              <div style={{ display: "grid", gap: "0.65rem" }}>
                {linkedAuthors.length > 0 ? (
                  linkedAuthors.map((a) => (
                    <Link key={a.slug} to={`/team/${a.slug}`} style={{ display: "block", padding: "0.55rem 0.7rem", borderRadius: "0.6rem", background: "var(--surface-2)", color: "var(--text)" }}>
                      <strong style={{ display: "block", fontSize: "0.92rem" }}>{a.name}</strong>
                      <small className="muted">{a.role_title}</small>
                    </Link>
                  ))
                ) : (
                  <p className="muted" style={{ margin: 0 }}>{(pub.authors || []).join(", ")}</p>
                )}
              </div>
            </div>

            <div className="card">
              <span className="eyebrow">Linked Departments</span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                {linkedDepts.map((d) => (
                  <Link key={d.slug} to={`/research/${d.slug}`} className="badge">
                    {d.name}
                  </Link>
                ))}
              </div>
            </div>

            {pub.doi_url && (
              <a href={pub.doi_url} target="_blank" rel="noreferrer noopener" className="btn btn--primary">
                <BookOpen size={16} /> View External Publication <ExternalLink size={15} />
              </a>
            )}
          </div>

          <div className="card card--accent-top">
            <span className="eyebrow">Abstract</span>
            <p style={{ fontSize: "1.02rem", lineHeight: 1.8, marginBottom: "1.5rem" }}>
              {pub.abstract || "Detailed abstract is maintained in the CIKI Lab academic archive."}
            </p>
            <div style={{ paddingTop: "1rem", borderTop: "1px solid var(--border)", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
              <span className="muted" style={{ fontSize: "0.86rem" }}>All Authors: {(pub.authors || []).join(", ")}</span>
              <span className="mono muted" style={{ fontSize: "0.8rem" }}>Status: {pub.status}</span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

import { useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, BookOpen, ExternalLink, Search, SlidersHorizontal } from "lucide-react";
import usePageMeta from "../hooks/usePageMeta";
import { useData } from "../context/DataContext";

export function PublicationsPage() {
  const { publications, departments, members, stats, publicLoading } = useData();
  const [searchParams, setSearchParams] = useSearchParams();
  usePageMeta("Publications & Achievements", "Browse CIKI Lab peer-reviewed papers, book chapters, and patents.");

  const initialType = searchParams.get("type") || "ALL";
  const initialPerson = searchParams.get("person") || "ALL";

  const [queryText, setQueryText] = useState("");
  const [typeFilter, setTypeFilter] = useState(initialType);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [deptFilter, setDeptFilter] = useState("ALL");
  const [yearFilter, setYearFilter] = useState("ALL");
  const [personFilter, setPersonFilter] = useState(initialPerson);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const years = useMemo(() => {
    return [...new Set(publications.map((p) => p.year))].sort((a, b) => b - a);
  }, [publications]);

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return publications.filter((p) => {
      if (typeFilter !== "ALL" && p.pub_type !== typeFilter) return false;
      if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
      if (yearFilter !== "ALL" && String(p.year) !== String(yearFilter)) return false;
      if (deptFilter !== "ALL" && !(p.department_slugs || []).includes(deptFilter)) return false;
      if (personFilter !== "ALL" && !(p.author_slugs || []).includes(personFilter)) return false;
      if (q) {
        const hay = `${p.title} ${p.venue} ${(p.authors || []).join(" ")} ${p.abstract || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [publications, queryText, typeFilter, statusFilter, yearFilter, deptFilter, personFilter]);

  const clearAll = () => {
    setQueryText("");
    setTypeFilter("ALL");
    setStatusFilter("ALL");
    setDeptFilter("ALL");
    setYearFilter("ALL");
    setPersonFilter("ALL");
    setSearchParams({});
  };

  const selectedPerson = members.find((m) => m.slug === personFilter);

  return (
    <>
      <section className="page-header">
        <div className="site-container">
          <span className="eyebrow">Research Outputs</span>
          <h1>Publications &amp; Patents</h1>
          <p className="section-lead">
            Explore peer-reviewed journal articles, conference proceedings, book chapters, and patent filings across CIKI Lab research areas.
          </p>

          {/* AIRIL 4-KPI Summary Strip */}
          <div className="grid-4" style={{ marginTop: "1.75rem" }}>
            <div className="card" style={{ padding: "1.1rem 1.25rem" }}>
              <strong style={{ fontSize: "1.75rem", color: "var(--primary)", fontFamily: "var(--font-display)" }}>
                {stats.totalPublications || publications.length}
              </strong>
              <div className="muted" style={{ fontSize: "0.82rem" }}>Total Publications</div>
            </div>
            <div className="card" style={{ padding: "1.1rem 1.25rem" }}>
              <strong style={{ fontSize: "1.75rem", color: "var(--emerald)", fontFamily: "var(--font-display)" }}>
                {stats.totalCitations || 0}
              </strong>
              <div className="muted" style={{ fontSize: "0.82rem" }}>Total Citations</div>
            </div>
            <div className="card" style={{ padding: "1.1rem 1.25rem" }}>
              <strong style={{ fontSize: "1.75rem", color: "var(--primary)", fontFamily: "var(--font-display)" }}>
                {stats.yearsActive || years.length}
              </strong>
              <div className="muted" style={{ fontSize: "0.82rem" }}>Years Active</div>
            </div>
            <div className="card" style={{ padding: "1.1rem 1.25rem" }}>
              <strong style={{ fontSize: "1.75rem", color: "var(--mint)", fontFamily: "var(--font-display)" }}>
                {stats.latestYear || years[0] || 2026}
              </strong>
              <div className="muted" style={{ fontSize: "0.82rem" }}>Latest Research</div>
            </div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="site-container">
          <div className="filter-bar">
            <div style={{ position: "relative", flex: "1 1 280px" }}>
              <Search size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-dim)" }} />
              <input
                className="input"
                style={{ paddingLeft: "2.35rem" }}
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Search publications, authors, or venues..."
              />
            </div>

            <select
              className="select"
              style={{ width: "auto", minWidth: 140 }}
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              aria-label="Filter by year"
            >
              <option value="ALL">All Years</option>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>

            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setFiltersOpen((v) => !v)}>
              <SlidersHorizontal size={15} /> {filtersOpen ? "Hide Filters" : "More Filters"}
            </button>

            {(typeFilter !== "ALL" || statusFilter !== "ALL" || deptFilter !== "ALL" || yearFilter !== "ALL" || personFilter !== "ALL" || queryText) && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={clearAll}>Clear</button>
            )}
          </div>

          {selectedPerson && (
            <div className="badge" style={{ marginBottom: "1.25rem" }}>
              Filtered by author: {selectedPerson.name}
            </div>
          )}

          {filtersOpen && (
            <div className="card" style={{ marginBottom: "1.5rem", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.9rem" }}>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem", display: "block", marginBottom: 4 }}>Output Type</label>
                <select className="select" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                  <option value="ALL">All Types</option>
                  <option value="JOURNAL">Journal Articles</option>
                  <option value="CONFERENCE">Conference Papers</option>
                  <option value="BOOK_CHAPTER">Book Chapters</option>
                  <option value="PATENT">Patents</option>
                </select>
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem", display: "block", marginBottom: 4 }}>Publication Status</label>
                <select className="select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="ALL">All Statuses</option>
                  <option value="Published online">Published online</option>
                  <option value="Published">Published</option>
                  <option value="Accepted">Accepted</option>
                  <option value="Under review">Under review</option>
                  <option value="Filed">Filed</option>
                </select>
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem", display: "block", marginBottom: 4 }}>Department</label>
                <select className="select" value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
                  <option value="ALL">All Departments</option>
                  {departments.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
                </select>
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem", display: "block", marginBottom: 4 }}>Researcher</label>
                <select className="select" value={personFilter} onChange={(e) => setPersonFilter(e.target.value)}>
                  <option value="ALL">All Authors</option>
                  {members.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}
                </select>
              </div>
            </div>
          )}

          {publicLoading && publications.length === 0 ? (
            <div className="card" style={{ textAlign: "center", padding: "3rem" }}>
              <p className="muted" style={{ margin: 0 }}>Loading publications...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="card" style={{ textAlign: "center", padding: "3rem" }}>
              <p className="muted" style={{ marginBottom: "1rem" }}>No research outputs matched your filters.</p>
              <button type="button" className="btn btn--primary btn--sm" onClick={clearAll}>Reset Filters</button>
            </div>
          ) : (
            <div className="grid-3">
              {filtered.map((p) => (
                <article key={p.slug} className="card card--accent-top" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "0.85rem" }}>
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.6rem" }}>
                      <span className="badge">{p.year} · {p.pub_type.replace("_", " ")}</span>
                      <span className="badge badge--emerald">{p.status}</span>
                    </div>
                    <h3 style={{ fontSize: "1.08rem", lineHeight: 1.35, marginBottom: "0.5rem" }}>
                      <Link to={`/achievements/${p.slug}`} style={{ color: "inherit" }}>{p.title}</Link>
                    </h3>
                    <p className="muted" style={{ fontSize: "0.84rem", marginBottom: "0.35rem" }}>
                      {(p.authors || []).join(", ")}
                    </p>
                    <small className="muted">{p.venue}</small>
                  </div>

                  <div style={{ paddingTop: "0.8rem", borderTop: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span className="badge badge--muted">{p.citations || 0} citations</span>
                    <Link to={`/achievements/${p.slug}`} className="btn--link" style={{ fontSize: "0.84rem" }}>
                      View Paper Details
                    </Link>
                  </div>
                </article>
              ))}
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

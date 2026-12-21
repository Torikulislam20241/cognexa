import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { ArrowRight, Calendar, CheckCircle2, Clock, FileDown, Mail, MapPin, Phone, RotateCcw, Send } from "lucide-react";
import usePageMeta from "../hooks/usePageMeta";
import { useData } from "../context/DataContext";

const DRAFT_STORAGE_KEY = "ciki_application_draft_v1";
const DRAFT_TTL_MS = 24 * 60 * 60 * 1000;

const DEFAULT_MEMBERSHIP_GRADES = [
  {
    grade: "CIKI Fellow",
    eligibility:
      "At least one published article in a Web of Science Core Collection journal ranked Q1 in JCR or a Scopus-indexed journal ranked Q1 by CiteScore. Applicants must also demonstrate research leadership.",
  },
  {
    grade: "Senior Researcher",
    eligibility:
      "At least one published article in a Web of Science Core Collection journal ranked Q2 or Q3 in JCR or a Scopus-indexed journal ranked Q2 or Q3 by CiteScore.",
  },
  {
    grade: "Researcher",
    eligibility:
      "At least one published article in a Scopus-indexed journal with a CiteScore quartile of Q4 or higher.",
  },
  {
    grade: "Associate Researcher",
    eligibility:
      "At least one published conference paper with its own Scopus record.",
  },
  {
    grade: "Research Trainee",
    eligibility:
      "Intermediate Python skills and active participation in a supervised project while learning research methods and contributing to assigned work.",
  },
];

const emptyDraft = {
  position_slug: "",
  position_title: "",
  full_name: "",
  email: "",
  phone: "",
  current_location: "",
  university: "",
  other_university: "",
  education: "",
  qualification: "",
  orcid: "",
  linkedin_url: "",
  portfolio_url: "",
  preferred_team: "",
  department_slugs: [],
  skills: "",
  experience: "",
  cover_letter: "",
  availability: "",
  compensation: "",
  avatar_name: "",
  avatar_data: "",
  cv_name: "",
  cv_data: "",
  consent_accepted: false,
};

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export function JoinPage() {
  const { slug } = useParams();
  const { site, positions, departments, publicLoading } = useData();
  usePageMeta(
    "Join CIKI Lab",
    `Open positions, membership structure grades, and research applications at ${site.fullName || "CIKI Lab"}.`
  );

  const [selectedPosition, setSelectedPosition] = useState(null);
  const [draft, setDraft] = useState(() => {
    if (typeof window === "undefined") return emptyDraft;
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return emptyDraft;
      const parsed = JSON.parse(raw);
      if (!parsed?.savedAt || Date.now() - parsed.savedAt > DRAFT_TTL_MS) {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
        return emptyDraft;
      }
      return { ...emptyDraft, ...(parsed.data || {}) };
    } catch {
      return emptyDraft;
    }
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const openPositions = useMemo(() => positions.filter((p) => p.status === "Open"), [positions]);
  const secondaryPositions = useMemo(() => positions.filter((p) => p.status !== "Open"), [positions]);
  const grades = Array.isArray(site.membershipGrades) && site.membershipGrades.length > 0
    ? site.membershipGrades
    : DEFAULT_MEMBERSHIP_GRADES;
  const pdfUrl = site.membershipPdfUrl || "/brand/ciki-membership-structure.pdf";

  useEffect(() => {
    if (slug && positions.length) {
      const found = positions.find((p) => p.slug === slug);
      if (found && found.status === "Open") {
        setSelectedPosition(found);
        setDraft((prev) => ({ ...prev, position_slug: found.slug, position_title: found.title }));
      }
    }
  }, [slug, positions]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify({ savedAt: Date.now(), data: draft }));
    } catch {
      // Ignore quota errors if file attachment is large
    }
  }, [draft]);

  const toggleDept = (deptSlug) => {
    setDraft((prev) => {
      const exists = prev.department_slugs.includes(deptSlug);
      return {
        ...prev,
        department_slugs: exists
          ? prev.department_slugs.filter((d) => d !== deptSlug)
          : [...prev.department_slugs, deptSlug],
      };
    });
  };

  const handleFile = async (e, kind) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const maxBytes = kind === "avatar" ? 300 * 1024 : 1024 * 1024;
    if (file.size > maxBytes) {
      setFeedback({
        ok: false,
        msg: kind === "avatar" ? "Profile photo must be 300 KB or less." : "CV / Resume must be 1 MB or less.",
      });
      e.target.value = "";
      return;
    }
    const dataUrl = await readFileAsBase64(file);
    setFeedback(null);
    setDraft((prev) => ({
      ...prev,
      [`${kind}_name`]: file.name,
      [`${kind}_data`]: dataUrl,
    }));
  };

  const selectOpenPosition = (pos) => {
    if (pos.status !== "Open") return;
    setSelectedPosition(pos);
    setDraft((prev) => ({ ...prev, position_slug: pos.slug, position_title: pos.title }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const payload = {
        ...draft,
        university: draft.university === "Other (specify below)" ? draft.other_university || "Other" : draft.university,
      };
      const res = await fetch("/api/public?action=apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Submission failed. Please check your entries and try again.");
      setFeedback({ ok: true, msg: data.message });
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      setDraft(emptyDraft);
      setSelectedPosition(null);
    } catch (err) {
      setFeedback({ ok: false, msg: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="page-header">
        <div className="site-container">
          <span className="eyebrow">Careers &amp; Membership</span>
          <h1>Join {site.name || "CIKI Lab"}</h1>
          <p className="section-lead">
            Review open recruitment positions, five-grade membership eligibility criteria, and submit your application for review by HR and Lab Leadership.
          </p>

          <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap", marginTop: "1.2rem" }}>
            <a href="#open-positions" className="btn btn--primary btn--sm">1. Open Positions</a>
            <a href="#membership-structure" className="btn btn--ghost btn--sm">2. Membership Structure</a>
            <a href="#application-form" className="btn btn--ghost btn--sm">3. Application Form</a>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="site-container" style={{ display: "grid", gap: "3.25rem" }}>
          {/* 1 — OPEN POSITIONS */}
          <div id="open-positions">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.25rem" }}>
              <div>
                <span className="eyebrow">Step 1 · Recruitment Status</span>
                <h2 style={{ margin: 0 }}>
                  Open Positions ({publicLoading && positions.length === 0 ? "..." : openPositions.length})
                </h2>
              </div>
              <a href="#membership-structure" className="btn--link" style={{ fontSize: "0.88rem" }}>
                See 5 Membership Grades <ArrowRight size={14} />
              </a>
            </div>

            {openPositions.length === 0 ? (
              <div className="ciki-empty-state" style={{ marginBottom: secondaryPositions.length ? "1.5rem" : 0 }}>
                <strong style={{ display: "block", color: "var(--text)", marginBottom: "0.35rem" }}>
                  No active open recruitment calls at this moment
                </strong>
                <p style={{ margin: "0 0 0.85rem", fontSize: "0.92rem" }}>
                  Please review the five membership grades to check publication and technical eligibility ahead of the next cohort call.
                </p>
                <a href="#membership-structure" className="btn btn--ghost btn--sm">
                  View Membership Structure <ArrowRight size={14} />
                </a>
              </div>
            ) : (
              <div className="grid-2" style={{ marginBottom: secondaryPositions.length ? "1.5rem" : 0 }}>
                {openPositions.map((p) => (
                  <article key={p.slug} className="position-card position-card--open">
                    <div>
                      <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap", marginBottom: "0.6rem" }}>
                        <span className="badge badge--emerald">Open</span>
                        {p.type && <span className="badge">{p.type}</span>}
                        {p.membership_tier && <span className="badge badge--muted">{p.membership_tier}</span>}
                      </div>
                      <h3 style={{ fontSize: "1.22rem", margin: "0 0 0.4rem" }}>{p.title}</h3>
                      {p.summary && <p className="muted" style={{ fontSize: "0.9rem", margin: 0, lineHeight: 1.6 }}>{p.summary}</p>}
                    </div>

                    {(p.deadline || p.work_arrangement || p.location) && (
                      <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", fontSize: "0.82rem" }} className="muted">
                        {(p.work_arrangement || p.location) && (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                            <MapPin size={14} color="var(--primary)" /> {p.work_arrangement || p.location}
                          </span>
                        )}
                        {p.deadline && (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                            <Clock size={14} color="var(--primary)" /> Deadline: {p.deadline}
                          </span>
                        )}
                      </div>
                    )}

                    {(p.eligibility || []).length > 0 && (
                      <div>
                        <strong style={{ fontSize: "0.84rem", display: "block", marginBottom: "0.35rem" }}>Essential Eligibility</strong>
                        <ul style={{ margin: 0, paddingLeft: "1.15rem", fontSize: "0.86rem" }} className="muted">
                          {p.eligibility.map((item, idx) => (
                            <li key={idx} style={{ marginBottom: "0.2rem" }}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div style={{ paddingTop: "0.25rem" }}>
                      <a
                        href="#application-form"
                        className="btn btn--primary btn--sm"
                        onClick={() => selectOpenPosition(p)}
                      >
                        Apply <ArrowRight size={14} />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {secondaryPositions.length > 0 && (
              <div style={{ marginTop: "1rem" }}>
                <h3 style={{ fontSize: "1rem", color: "var(--text-muted)", marginBottom: "0.75rem" }}>
                  Upcoming &amp; Closed Listings
                </h3>
                <div className="grid-2">
                  {secondaryPositions.map((p) => {
                    const isSoon = p.status === "Coming Soon";
                    return (
                      <article key={p.slug} className="position-card position-card--secondary">
                        <div>
                          <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap", marginBottom: "0.5rem" }}>
                            <span className={`badge ${isSoon ? "badge--amber" : "badge--muted"}`}>{p.status}</span>
                            {p.type && <span className="badge badge--muted">{p.type}</span>}
                          </div>
                          <h4 style={{ fontSize: "1.08rem", margin: "0 0 0.35rem" }}>{p.title}</h4>
                          {p.summary && <p className="muted" style={{ fontSize: "0.86rem", margin: 0 }}>{p.summary}</p>}
                        </div>
                        <div className="muted" style={{ fontSize: "0.82rem", display: "flex", gap: "0.9rem", flexWrap: "wrap" }}>
                          {isSoon && p.opening_date && (
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                              <Calendar size={14} /> Opens: {p.opening_date}
                            </span>
                          )}
                          {!isSoon && (
                            <span>Applications closed — check back during the next recruitment cycle or review Membership Structure below.</span>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 2 — MEMBERSHIP STRUCTURE (5 GRADES) */}
          <div id="membership-structure" style={{ borderTop: "1px solid var(--border)", paddingTop: "2.5rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem", marginBottom: "1.25rem" }}>
              <div>
                <span className="eyebrow">Step 2 · Eligibility &amp; Progression</span>
                <h2 style={{ margin: 0 }}>CIKI Lab Membership Structure</h2>
                <p className="muted" style={{ margin: "0.35rem 0 0", maxWidth: "70ch", fontSize: "0.94rem" }}>
                  These five grades define academic and technical eligibility across CIKI Lab. The status of each Open Position above determines whether applications for a specific call are currently open.
                </p>
              </div>
              {pdfUrl && (
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="btn btn--ghost btn--sm"
                >
                  <FileDown size={15} /> CIKI Lab Membership Structure PDF
                </a>
              )}
            </div>

            <div className="membership-grid">
              {grades.map((g) => (
                <div key={g.grade} className="membership-grade-card">
                  <div>
                    <span className="badge">{g.grade}</span>
                  </div>
                  <div style={{ fontSize: "0.93rem", lineHeight: 1.65, color: "var(--text)" }}>
                    {g.eligibility}
                  </div>
                </div>
              ))}
            </div>

            <div className="card" style={{ marginTop: "1.1rem", background: "var(--bg-alt)", display: "grid", gap: "0.6rem" }}>
              <p style={{ margin: 0, fontSize: "0.9rem", lineHeight: 1.65, color: "var(--text)" }}>
                <strong>Web of Science Core Collection (WoS):</strong> The accepted indexes are Science Citation Index Expanded (<strong>SCIE</strong>), Social Sciences Citation Index (<strong>SSCI</strong>), Arts &amp; Humanities Citation Index (<strong>AHCI</strong>), and Emerging Sources Citation Index (<strong>ESCI</strong>). For this route, the journal must have the required quartile in Clarivate&apos;s <strong>Journal Citation Reports (JCR)</strong>.
              </p>
              <p style={{ margin: 0, fontSize: "0.9rem", lineHeight: 1.65, color: "var(--text)" }}>
                <strong>Scopus:</strong> Use the journal&apos;s <strong>Scopus CiteScore</strong> quartile to verify journal eligibility. For conference papers, verify the individual publication record in Scopus.
              </p>
            </div>
          </div>

          {/* 3 — APPLICATION FORM */}
          <div id="application-form" className="card card--accent-top" style={{ maxWidth: 960, width: "100%", margin: "0 auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.25rem" }}>
              <div>
                <span className="eyebrow">Step 3 · Application Form</span>
                <h2 style={{ margin: 0 }}>{selectedPosition ? `Apply: ${selectedPosition.title}` : "Submit Lab Application"}</h2>
                <small className="muted">
                  Text and selections are saved locally in this browser for 24 hours. Upload limits: Photo JPEG/PNG/WebP max 300 KB; CV PDF/DOCX max 1 MB.
                </small>
              </div>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => {
                  localStorage.removeItem(DRAFT_STORAGE_KEY);
                  setDraft(emptyDraft);
                  setSelectedPosition(null);
                  setFeedback(null);
                }}
              >
                <RotateCcw size={14} /> Reset Draft
              </button>
            </div>

            {selectedPosition && (
              <div style={{ padding: "1rem", borderRadius: "0.85rem", background: "var(--surface-2)", marginBottom: "1.5rem", display: "grid", gap: "0.55rem" }}>
                <strong>Selected Open Role: {selectedPosition.title}</strong>
                {((selectedPosition.responsibilities || []).length > 0 || (selectedPosition.eligibility || []).length > 0) && (
                  <ul style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "0.86rem" }} className="muted">
                    {(selectedPosition.responsibilities || []).map((r, i) => <li key={i}>{r}</li>)}
                    {(selectedPosition.eligibility || []).map((el, i) => <li key={`el-${i}`}>{el}</li>)}
                  </ul>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: "grid", gap: "1.5rem" }}>
              {/* Personal Details */}
              <div>
                <h3 style={{ fontSize: "1.05rem", borderBottom: "1px solid var(--border)", paddingBottom: "0.45rem" }}>
                  1. Personal &amp; Academic Details
                </h3>
                <div className="grid-2" style={{ gap: "1rem", marginTop: "0.9rem" }}>
                  <div>
                    <label htmlFor="app-name" className="muted" style={{ fontSize: "0.8rem" }}>Full Name *</label>
                    <input id="app-name" className="input" required value={draft.full_name} onChange={(e) => setDraft({ ...draft, full_name: e.target.value })} />
                  </div>
                  <div>
                    <label htmlFor="app-email" className="muted" style={{ fontSize: "0.8rem" }}>Email Address *</label>
                    <input id="app-email" className="input" type="email" required value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
                  </div>
                  <div>
                    <label htmlFor="app-phone" className="muted" style={{ fontSize: "0.8rem" }}>Phone</label>
                    <input id="app-phone" className="input" type="tel" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} />
                  </div>
                  <div>
                    <label htmlFor="app-loc" className="muted" style={{ fontSize: "0.8rem" }}>Current Location *</label>
                    <input id="app-loc" className="input" required value={draft.current_location} onChange={(e) => setDraft({ ...draft, current_location: e.target.value })} placeholder="City, Country" />
                  </div>
                  <div>
                    <label htmlFor="app-univ" className="muted" style={{ fontSize: "0.8rem" }}>University / Organization</label>
                    <select id="app-univ" className="select" value={draft.university} onChange={(e) => setDraft({ ...draft, university: e.target.value })}>
                      <option value="">— Select institution —</option>
                      {(site.universitiesList || []).map((u) => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>
                  {draft.university === "Other (specify below)" && (
                    <div>
                      <label htmlFor="app-other-univ" className="muted" style={{ fontSize: "0.8rem" }}>Specify University / Org</label>
                      <input id="app-other-univ" className="input" value={draft.other_university} onChange={(e) => setDraft({ ...draft, other_university: e.target.value })} />
                    </div>
                  )}
                  <div>
                    <label htmlFor="app-edu" className="muted" style={{ fontSize: "0.8rem" }}>Education *</label>
                    <input id="app-edu" className="input" required value={draft.education} onChange={(e) => setDraft({ ...draft, education: e.target.value })} placeholder="e.g. BSc in CSE (Final Year)" />
                  </div>
                  <div>
                    <label htmlFor="app-qual" className="muted" style={{ fontSize: "0.8rem" }}>Qualification / CGPA *</label>
                    <input id="app-qual" className="input" required value={draft.qualification} onChange={(e) => setDraft({ ...draft, qualification: e.target.value })} placeholder="Key degree or CGPA summary" />
                  </div>
                </div>
              </div>

              {/* Research & Experience */}
              <div>
                <h3 style={{ fontSize: "1.05rem", borderBottom: "1px solid var(--border)", paddingBottom: "0.45rem" }}>
                  2. Position, Research Areas &amp; Experience
                </h3>
                <div className="grid-2" style={{ gap: "1rem", marginTop: "0.9rem" }}>
                  <div>
                    <label htmlFor="app-position" className="muted" style={{ fontSize: "0.8rem" }}>Position Applying For *</label>
                    <select
                      id="app-position"
                      className="select"
                      required
                      value={draft.position_title}
                      onChange={(e) => {
                        const pos = openPositions.find((p) => p.title === e.target.value);
                        setSelectedPosition(pos || null);
                        setDraft({ ...draft, position_title: e.target.value, position_slug: pos?.slug || "" });
                      }}
                    >
                      <option value="">— Select open position —</option>
                      {openPositions.map((p) => (
                        <option key={p.slug} value={p.title}>{p.title} ({p.membership_tier})</option>
                      ))}
                      <option value="General Lab Application">General Lab Application</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="app-wing" className="muted" style={{ fontSize: "0.8rem" }}>Preferred Wing / Team</label>
                    <select id="app-wing" className="select" value={draft.preferred_team} onChange={(e) => setDraft({ ...draft, preferred_team: e.target.value })}>
                      <option value="">— Optional operational wing —</option>
                      {(site.wingsList || []).map((w) => <option key={w} value={w}>{w}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="app-orcid" className="muted" style={{ fontSize: "0.8rem" }}>ORCID iD</label>
                    <input id="app-orcid" className="input" value={draft.orcid} onChange={(e) => setDraft({ ...draft, orcid: e.target.value })} placeholder="0000-0000-0000-0000" />
                  </div>
                  <div>
                    <label htmlFor="app-linkedin" className="muted" style={{ fontSize: "0.8rem" }}>LinkedIn Profile</label>
                    <input id="app-linkedin" className="input" value={draft.linkedin_url} onChange={(e) => setDraft({ ...draft, linkedin_url: e.target.value })} placeholder="https://linkedin.com/in/..." />
                  </div>
                  <div>
                    <label htmlFor="app-portfolio" className="muted" style={{ fontSize: "0.8rem" }}>Portfolio / GitHub / Google Scholar</label>
                    <input id="app-portfolio" className="input" value={draft.portfolio_url} onChange={(e) => setDraft({ ...draft, portfolio_url: e.target.value })} placeholder="https://github.com/..." />
                  </div>
                  <div>
                    <label htmlFor="app-avail" className="muted" style={{ fontSize: "0.8rem" }}>Availability &amp; Hours / Week</label>
                    <input id="app-avail" className="input" value={draft.availability} onChange={(e) => setDraft({ ...draft, availability: e.target.value })} placeholder="e.g. Immediate · 12 hrs/week" />
                  </div>
                </div>

                {departments.length > 0 && (
                  <div style={{ marginTop: "1rem" }}>
                    <label className="muted" style={{ fontSize: "0.8rem", display: "block", marginBottom: "0.5rem" }}>Research Area Interests</label>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                      {departments.map((d) => {
                        const active = draft.department_slugs.includes(d.slug);
                        return (
                          <button
                            key={d.slug}
                            type="button"
                            className={`pill-filter${active ? " active" : ""}`}
                            onClick={() => toggleDept(d.slug)}
                          >
                            {d.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div style={{ display: "grid", gap: "0.9rem", marginTop: "1rem" }}>
                  <div>
                    <label htmlFor="app-skills" className="muted" style={{ fontSize: "0.8rem" }}>Skills *</label>
                    <input id="app-skills" className="input" required value={draft.skills} onChange={(e) => setDraft({ ...draft, skills: e.target.value })} placeholder="Python, PyTorch, LaTeX, React, SQL..." />
                  </div>
                  <div>
                    <label htmlFor="app-exp" className="muted" style={{ fontSize: "0.8rem" }}>Relevant Experience *</label>
                    <textarea id="app-exp" className="textarea" rows={3} required value={draft.experience} onChange={(e) => setDraft({ ...draft, experience: e.target.value })} />
                  </div>
                  <div>
                    <label htmlFor="app-cover" className="muted" style={{ fontSize: "0.8rem" }}>Cover Letter / Motivation *</label>
                    <textarea id="app-cover" className="textarea" rows={4} required value={draft.cover_letter} onChange={(e) => setDraft({ ...draft, cover_letter: e.target.value })} />
                  </div>
                </div>
              </div>

              {/* Attachments & Consent */}
              <div>
                <h3 style={{ fontSize: "1.05rem", borderBottom: "1px solid var(--border)", paddingBottom: "0.45rem" }}>
                  3. Attachments &amp; Privacy Consent
                </h3>
                <div className="grid-2" style={{ gap: "1rem", marginTop: "0.9rem" }}>
                  <div>
                    <label htmlFor="app-avatar" className="muted" style={{ fontSize: "0.8rem", display: "block", marginBottom: 4 }}>
                      Profile Photo (JPEG/PNG/WebP, max 300 KB)
                    </label>
                    <input id="app-avatar" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => handleFile(e, "avatar")} />
                    {draft.avatar_name && <small className="muted" style={{ display: "block", marginTop: 4 }}>Attached: {draft.avatar_name}</small>}
                  </div>
                  <div>
                    <label htmlFor="app-cv" className="muted" style={{ fontSize: "0.8rem", display: "block", marginBottom: 4 }}>
                      CV / Resume (PDF/DOCX, max 1 MB)
                    </label>
                    <input id="app-cv" type="file" accept=".pdf,.doc,.docx" onChange={(e) => handleFile(e, "cv")} />
                    {draft.cv_name && <small className="muted" style={{ display: "block", marginTop: 4 }}>Attached: {draft.cv_name}</small>}
                  </div>
                </div>

                <label style={{ display: "flex", gap: "0.6rem", alignItems: "flex-start", marginTop: "1rem", fontSize: "0.86rem", cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={draft.consent_accepted}
                    onChange={(e) => setDraft({ ...draft, consent_accepted: e.target.checked })}
                    required
                    style={{ marginTop: 4 }}
                  />
                  <span className="muted">
                    I consent to {site.fullName || "CIKI Lab — Center for Intelligence, Knowledge and Innovation"} reviewing my application materials exclusively for recruitment and internal onboarding visibility by authorized HR &amp; Leadership staff.
                  </span>
                </label>
              </div>

              {feedback && (
                <div
                  role="status"
                  className={`badge ${feedback.ok ? "badge--emerald" : "badge--rose"}`}
                  style={{ padding: "0.75rem 1rem", borderRadius: "0.75rem", fontSize: "0.88rem", whiteSpace: "normal", lineHeight: 1.5 }}
                >
                  {feedback.ok && <CheckCircle2 size={16} />} {feedback.msg}
                </div>
              )}

              <button type="submit" className="btn btn--primary" disabled={submitting}>
                {submitting ? "Submitting Application..." : "Submit Application"} <Send size={16} />
              </button>
            </form>
          </div>

          {/* Recruitment FAQs */}
          {(site.recruitmentFaqs || []).length > 0 && (
            <div style={{ maxWidth: 960, width: "100%", margin: "0 auto" }}>
              <span className="eyebrow">Recruitment FAQ</span>
              <h2 style={{ marginBottom: "1rem" }}>Frequently Asked Questions</h2>
              <div style={{ display: "grid", gap: "0.85rem" }}>
                {site.recruitmentFaqs.map((faq) => (
                  <div key={faq.q} className="card">
                    <strong style={{ display: "block", marginBottom: "0.35rem" }}>{faq.q}</strong>
                    <p className="muted" style={{ margin: 0, fontSize: "0.9rem" }}>{faq.a}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export function ContactPage() {
  const { site } = useData();
  usePageMeta("Contact Us", `Contact ${site.fullName || "CIKI Lab"} for research collaboration, inquiries, or partnerships.`);

  const [form, setForm] = useState({ name: "", email: "", organization: "", subject: "Research Collaboration", message: "" });
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/public?action=contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to send message.");
      setFeedback({ ok: true, msg: data.message });
      setForm({ name: "", email: "", organization: "", subject: "Research Collaboration", message: "" });
    } catch (err) {
      setFeedback({ ok: false, msg: err.message });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <section className="page-header">
        <div className="site-container">
          <span className="eyebrow">Get In Touch</span>
          <h1>Contact {site.name || "CIKI Lab"}</h1>
          <p className="section-lead">Reach out for academic partnerships, dataset access, ethics inquiries, or media requests.</p>
        </div>
      </section>

      <section className="band">
        <div className="site-container split-36">
          <div style={{ display: "grid", gap: "1rem" }}>
            <div className="card">
              <span className="eyebrow">Visit Us</span>
              <p style={{ display: "flex", gap: "0.6rem", margin: 0 }}>
                <MapPin size={18} color="var(--primary)" style={{ flexShrink: 0, marginTop: 3 }} />
                <span className="muted">{(site.address || []).join(", ")}</span>
              </p>
            </div>
            <div className="card">
              <span className="eyebrow">Direct Channels</span>
              <div style={{ display: "grid", gap: "0.6rem" }}>
                <a href={`mailto:${site.email}`} style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}><Mail size={16} /> {site.email}</a>
                <a href={`tel:${site.phoneHref}`} style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}><Phone size={16} /> {site.phone}</a>
              </div>
            </div>
            {site.mapEmbed && (
              <div className="card" style={{ padding: 0, overflow: "hidden" }}>
                <iframe
                  title="CIKI Lab Location Map"
                  src={site.mapEmbed}
                  width="100%"
                  height="220"
                  style={{ border: 0, display: "block" }}
                  loading="lazy"
                />
              </div>
            )}
          </div>

          <div className="card card--accent-top">
            <h2 style={{ fontSize: "1.45rem", marginBottom: "1rem" }}>Send a Message</h2>
            <form onSubmit={onSubmit} style={{ display: "grid", gap: "1rem" }}>
              <div className="grid-2" style={{ gap: "1rem" }}>
                <div>
                  <label htmlFor="contact-name" className="muted" style={{ fontSize: "0.8rem" }}>Your Name *</label>
                  <input id="contact-name" className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="contact-email" className="muted" style={{ fontSize: "0.8rem" }}>Email *</label>
                  <input id="contact-email" className="input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
              </div>
              <div className="grid-2" style={{ gap: "1rem" }}>
                <div>
                  <label htmlFor="contact-org" className="muted" style={{ fontSize: "0.8rem" }}>Organization / University</label>
                  <input id="contact-org" className="input" value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="contact-subj" className="muted" style={{ fontSize: "0.8rem" }}>Subject *</label>
                  <select id="contact-subj" className="select" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}>
                    <option value="Research Collaboration">Research Collaboration</option>
                    <option value="Industry Partnership">Industry Partnership</option>
                    <option value="Dataset / Publication Request">Dataset / Publication Request</option>
                    <option value="Ethics Committee Inquiry">Ethics Committee Inquiry</option>
                    <option value="Membership / Recruitment">Membership / Recruitment</option>
                    <option value="General Inquiry">General Inquiry</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="contact-msg" className="muted" style={{ fontSize: "0.8rem" }}>Message *</label>
                <textarea id="contact-msg" className="textarea" rows={5} required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              </div>

              {feedback && (
                <div className={`badge ${feedback.ok ? "badge--emerald" : "badge--rose"}`} style={{ padding: "0.7rem 1rem", borderRadius: "0.75rem", fontSize: "0.88rem" }}>
                  {feedback.msg}
                </div>
              )}

              <button type="submit" className="btn btn--primary" disabled={sending}>
                {sending ? "Sending..." : "Send Message"} <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}

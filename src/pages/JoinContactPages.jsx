import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ArrowRight, CheckCircle2, Mail, MapPin, Phone, RotateCcw, Send } from "lucide-react";
import usePageMeta from "../hooks/usePageMeta";
import { useData } from "../context/DataContext";

const DRAFT_STORAGE_KEY = "cognexa_application_draft_v1";
const DRAFT_TTL_MS = 24 * 60 * 60 * 1000;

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
  usePageMeta("Join Us & Recruitment", `Open tracks, FAQs, and research applications at ${site.name}.`);

  const [statusFilter, setStatusFilter] = useState("Open");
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

  useEffect(() => {
    if (slug && positions.length) {
      const found = positions.find((p) => p.slug === slug);
      if (found) {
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

  const visiblePositions = positions.filter((p) => statusFilter === "All" || p.status === statusFilter);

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
    const maxBytes = kind === "avatar" ? 350 * 1024 : 1024 * 1024;
    if (file.size > maxBytes) {
      setFeedback({
        ok: false,
        msg: kind === "avatar" ? "Profile photo must be under 350 KB." : "CV / Resume must be under 1 MB.",
      });
      return;
    }
    const dataUrl = await readFileAsBase64(file);
    setDraft((prev) => ({
      ...prev,
      [`${kind}_name`]: file.name,
      [`${kind}_data`]: dataUrl,
    }));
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
      if (!res.ok) throw new Error(data?.error || "Submission failed.");
      setFeedback({ ok: true, msg: data.message });
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      setDraft(emptyDraft);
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
          <h1>Join Cognexa AI Research Lab</h1>
          <p className="section-lead">
            Portal accounts are strictly admin-provisioned after review—apply below to be considered for research tracks and operational wings.
          </p>

          <div className="grid-3" style={{ marginTop: "1.75rem" }}>
            <div className="card"><strong>Real Research</strong><p className="muted" style={{ margin: "0.35rem 0 0", fontSize: "0.86rem" }}>Work on reproducible experiments with clinical, NLP, vision, and edge systems.</p></div>
            <div className="card"><strong>Publish With Mentors</strong><p className="muted" style={{ margin: "0.35rem 0 0", fontSize: "0.86rem" }}>Structured guidance from Lab Leads and international faculty advisors.</p></div>
            <div className="card"><strong>Global Network</strong><p className="muted" style={{ margin: "0.35rem 0 0", fontSize: "0.86rem" }}>Collaborate across 8 partner institutions and multidisciplinary wings.</p></div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="site-container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
            <h2 style={{ margin: 0 }}>Open Positions ({publicLoading && positions.length === 0 ? "..." : visiblePositions.length})</h2>
            <div className="tabs">
              <button type="button" className={`tab-btn${statusFilter === "Open" ? " active" : ""}`} onClick={() => setStatusFilter("Open")}>Open positions</button>
              <button type="button" className={`tab-btn${statusFilter === "All" ? " active" : ""}`} onClick={() => setStatusFilter("All")}>All positions</button>
            </div>
          </div>

          <div className="grid-2" style={{ marginBottom: "2.5rem" }}>
            {visiblePositions.map((p) => (
              <article key={p.slug} className="card card--accent-top" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "0.9rem" }}>
                <div>
                  <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap", marginBottom: "0.5rem" }}>
                    <span className="badge">{p.type}</span>
                    <span className="badge badge--emerald">{p.membership_tier}</span>
                    <span className="badge badge--muted">{p.location}</span>
                  </div>
                  <h3 style={{ fontSize: "1.2rem", marginBottom: "0.4rem" }}>{p.title}</h3>
                  <p className="muted" style={{ fontSize: "0.9rem" }}>{p.summary}</p>
                </div>
                <div style={{ display: "flex", gap: "0.65rem" }}>
                  <a
                    href="#application-form"
                    className="btn btn--primary btn--sm"
                    onClick={() => {
                      setSelectedPosition(p);
                      setDraft((prev) => ({ ...prev, position_slug: p.slug, position_title: p.title }));
                    }}
                  >
                    Apply for Track <ArrowRight size={14} />
                  </a>
                </div>
              </article>
            ))}
          </div>

          {/* CIKI Multi-Section Application Form with 24h Draft Autosave */}
          <div id="application-form" className="card card--accent-top" style={{ maxWidth: 960, margin: "0 auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.25rem" }}>
              <div>
                <span className="eyebrow">Application Form</span>
                <h2 style={{ margin: 0 }}>{selectedPosition ? `Apply: ${selectedPosition.title}` : "Submit Lab Application"}</h2>
                <small className="muted">This browser saves your text &amp; selections locally for up to 24 hours to prevent accidental data loss.</small>
              </div>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => {
                  localStorage.removeItem(DRAFT_STORAGE_KEY);
                  setDraft(emptyDraft);
                  setSelectedPosition(null);
                }}
              >
                <RotateCcw size={14} /> Reset Draft
              </button>
            </div>

            {selectedPosition && (
              <div style={{ padding: "1rem", borderRadius: "0.85rem", background: "var(--surface-2)", marginBottom: "1.5rem", display: "grid", gap: "0.65rem" }}>
                <strong>Role Responsibilities &amp; Eligibility</strong>
                <ul style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "0.86rem" }} className="muted">
                  {(selectedPosition.responsibilities || []).map((r, i) => <li key={i}>{r}</li>)}
                  {(selectedPosition.eligibility || []).map((e, i) => <li key={`el-${i}`}>{e}</li>)}
                </ul>
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: "grid", gap: "1.5rem" }}>
              {/* Section 1: Personal Details */}
              <div>
                <h3 style={{ fontSize: "1.05rem", borderBottom: "1px solid var(--border)", paddingBottom: "0.45rem" }}>1. Personal &amp; Academic Details</h3>
                <div className="grid-2" style={{ gap: "1rem", marginTop: "0.9rem" }}>
                  <div>
                    <label className="muted" style={{ fontSize: "0.8rem" }}>Full Name *</label>
                    <input className="input" required value={draft.full_name} onChange={(e) => setDraft({ ...draft, full_name: e.target.value })} />
                  </div>
                  <div>
                    <label className="muted" style={{ fontSize: "0.8rem" }}>Email Address *</label>
                    <input className="input" type="email" required value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
                  </div>
                  <div>
                    <label className="muted" style={{ fontSize: "0.8rem" }}>Phone</label>
                    <input className="input" type="tel" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} />
                  </div>
                  <div>
                    <label className="muted" style={{ fontSize: "0.8rem" }}>Current Location *</label>
                    <input className="input" required value={draft.current_location} onChange={(e) => setDraft({ ...draft, current_location: e.target.value })} placeholder="City, Country" />
                  </div>
                  <div>
                    <label className="muted" style={{ fontSize: "0.8rem" }}>University / Organization</label>
                    <select className="select" value={draft.university} onChange={(e) => setDraft({ ...draft, university: e.target.value })}>
                      <option value="">— Select institution —</option>
                      {(site.universitiesList || []).map((u) => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>
                  {draft.university === "Other (specify below)" && (
                    <div>
                      <label className="muted" style={{ fontSize: "0.8rem" }}>Specify University / Org</label>
                      <input className="input" value={draft.other_university} onChange={(e) => setDraft({ ...draft, other_university: e.target.value })} />
                    </div>
                  )}
                  <div>
                    <label className="muted" style={{ fontSize: "0.8rem" }}>Education *</label>
                    <input className="input" required value={draft.education} onChange={(e) => setDraft({ ...draft, education: e.target.value })} placeholder="e.g. BSc in CSE (Final Year)" />
                  </div>
                  <div>
                    <label className="muted" style={{ fontSize: "0.8rem" }}>Qualification / CGPA *</label>
                    <input className="input" required value={draft.qualification} onChange={(e) => setDraft({ ...draft, qualification: e.target.value })} placeholder="Key degree or CGPA summary" />
                  </div>
                </div>
              </div>

              {/* Section 2: Research & Experience */}
              <div>
                <h3 style={{ fontSize: "1.05rem", borderBottom: "1px solid var(--border)", paddingBottom: "0.45rem" }}>2. Research Tracks &amp; Experience</h3>
                <div className="grid-2" style={{ gap: "1rem", marginTop: "0.9rem" }}>
                  <div>
                    <label className="muted" style={{ fontSize: "0.8rem" }}>Position Applying For *</label>
                    <select
                      className="select"
                      required
                      value={draft.position_title}
                      onChange={(e) => {
                        const pos = positions.find((p) => p.title === e.target.value);
                        setDraft({ ...draft, position_title: e.target.value, position_slug: pos?.slug || "" });
                      }}
                    >
                      <option value="">— Select position —</option>
                      {positions.map((p) => <option key={p.slug} value={p.title}>{p.title}</option>)}
                      <option value="General Lab Application">General Lab Application</option>
                    </select>
                  </div>
                  <div>
                    <label className="muted" style={{ fontSize: "0.8rem" }}>Preferred Wing / Team</label>
                    <select className="select" value={draft.preferred_team} onChange={(e) => setDraft({ ...draft, preferred_team: e.target.value })}>
                      <option value="">— Optional operational wing —</option>
                      {(site.wingsList || []).map((w) => <option key={w} value={w}>{w}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="muted" style={{ fontSize: "0.8rem" }}>ORCID iD</label>
                    <input className="input" value={draft.orcid} onChange={(e) => setDraft({ ...draft, orcid: e.target.value })} placeholder="0000-0000-0000-0000" />
                  </div>
                  <div>
                    <label className="muted" style={{ fontSize: "0.8rem" }}>LinkedIn Profile</label>
                    <input className="input" value={draft.linkedin_url} onChange={(e) => setDraft({ ...draft, linkedin_url: e.target.value })} placeholder="https://linkedin.com/in/..." />
                  </div>
                  <div>
                    <label className="muted" style={{ fontSize: "0.8rem" }}>Portfolio / GitHub / Google Scholar</label>
                    <input className="input" value={draft.portfolio_url} onChange={(e) => setDraft({ ...draft, portfolio_url: e.target.value })} placeholder="https://github.com/..." />
                  </div>
                  <div>
                    <label className="muted" style={{ fontSize: "0.8rem" }}>Availability &amp; Hours / Week</label>
                    <input className="input" value={draft.availability} onChange={(e) => setDraft({ ...draft, availability: e.target.value })} placeholder="e.g. Immediate · 12 hrs/week" />
                  </div>
                </div>

                <div style={{ marginTop: "1rem" }}>
                  <label className="muted" style={{ fontSize: "0.8rem", display: "block", marginBottom: "0.5rem" }}>Research Department Interests</label>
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

                <div style={{ display: "grid", gap: "0.9rem", marginTop: "1rem" }}>
                  <div>
                    <label className="muted" style={{ fontSize: "0.8rem" }}>Skills *</label>
                    <input className="input" required value={draft.skills} onChange={(e) => setDraft({ ...draft, skills: e.target.value })} placeholder="Python, PyTorch, LaTeX, React, SQL..." />
                  </div>
                  <div>
                    <label className="muted" style={{ fontSize: "0.8rem" }}>Relevant Experience *</label>
                    <textarea className="textarea" rows={3} required value={draft.experience} onChange={(e) => setDraft({ ...draft, experience: e.target.value })} />
                  </div>
                  <div>
                    <label className="muted" style={{ fontSize: "0.8rem" }}>Cover Letter / Motivation *</label>
                    <textarea className="textarea" rows={4} required value={draft.cover_letter} onChange={(e) => setDraft({ ...draft, cover_letter: e.target.value })} />
                  </div>
                </div>
              </div>

              {/* Section 3: Attachments & Consent */}
              <div>
                <h3 style={{ fontSize: "1.05rem", borderBottom: "1px solid var(--border)", paddingBottom: "0.45rem" }}>3. Attachments &amp; Privacy Consent</h3>
                <div className="grid-2" style={{ gap: "1rem", marginTop: "0.9rem" }}>
                  <div>
                    <label className="muted" style={{ fontSize: "0.8rem", display: "block", marginBottom: 4 }}>Profile Photo (JPEG/PNG/WebP, max 350 KB)</label>
                    <input type="file" accept="image/*" onChange={(e) => handleFile(e, "avatar")} />
                    {draft.avatar_name && <small className="muted" style={{ display: "block", marginTop: 4 }}>Attached: {draft.avatar_name}</small>}
                  </div>
                  <div>
                    <label className="muted" style={{ fontSize: "0.8rem", display: "block", marginBottom: 4 }}>CV / Resume (PDF/DOCX, max 1 MB)</label>
                    <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => handleFile(e, "cv")} />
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
                    I consent to Cognexa AI Research &amp; Innovation Lab reviewing my application materials exclusively for recruitment and internal onboarding visibility by authorized HR &amp; Leadership staff.
                  </span>
                </label>
              </div>

              {feedback && (
                <div className={`badge ${feedback.ok ? "badge--emerald" : "badge--rose"}`} style={{ padding: "0.75rem 1rem", borderRadius: "0.75rem", fontSize: "0.88rem" }}>
                  {feedback.ok && <CheckCircle2 size={16} />} {feedback.msg}
                </div>
              )}

              <button type="submit" className="btn btn--primary" disabled={submitting}>
                {submitting ? "Submitting Application..." : "Submit Application"} <Send size={16} />
              </button>
            </form>
          </div>

          {/* Recruitment FAQs */}
          <div style={{ maxWidth: 960, margin: "3rem auto 0" }}>
            <span className="eyebrow">Recruitment FAQ</span>
            <h2 style={{ marginBottom: "1rem" }}>Frequently Asked Questions</h2>
            <div style={{ display: "grid", gap: "0.85rem" }}>
              {(site.recruitmentFaqs || []).map((faq) => (
                <div key={faq.q} className="card">
                  <strong style={{ display: "block", marginBottom: "0.35rem" }}>{faq.q}</strong>
                  <p className="muted" style={{ margin: 0, fontSize: "0.9rem" }}>{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function ContactPage() {
  const { site } = useData();
  usePageMeta("Contact Us", `Contact ${site.fullName} for research collaboration, inquiries, or partnerships.`);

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
          <h1>Contact {site.name}</h1>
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
                  title="Cognexa Lab Location Map"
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
                  <label className="muted" style={{ fontSize: "0.8rem" }}>Your Name *</label>
                  <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div>
                  <label className="muted" style={{ fontSize: "0.8rem" }}>Email *</label>
                  <input className="input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
              </div>
              <div className="grid-2" style={{ gap: "1rem" }}>
                <div>
                  <label className="muted" style={{ fontSize: "0.8rem" }}>Organization / University</label>
                  <input className="input" value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} />
                </div>
                <div>
                  <label className="muted" style={{ fontSize: "0.8rem" }}>Subject *</label>
                  <select className="select" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}>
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
                <label className="muted" style={{ fontSize: "0.8rem" }}>Message *</label>
                <textarea className="textarea" rows={5} required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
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

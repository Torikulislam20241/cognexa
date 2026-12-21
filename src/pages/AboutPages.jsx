import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, ShieldCheck, Users } from "lucide-react";
import usePageMeta from "../hooks/usePageMeta";
import { useData } from "../context/DataContext";

export function AboutPage() {
  const { site, departments, members, publications } = useData();
  usePageMeta("About the Lab", `About ${site.fullName} — governance, research focus, and community.`);

  return (
    <>
      <section className="page-header">
        <div className="site-container">
          <span className="eyebrow">About {site.name}</span>
          <h1>Advancing Trustworthy Machine Intelligence</h1>
          <p className="section-lead">{site.tagline}</p>
        </div>
      </section>

      <section className="band">
        <div className="site-container split-36">
          <div>
            <span className="eyebrow">Lab Identity</span>
            <h2 className="section-h2">Built for Open Rigor</h2>
            <p className="muted" style={{ lineHeight: 1.7 }}>
              Founded in {site.established || "2023"} in Dhaka, Bangladesh, {site.fullName} unites faculty investigators, associates, student fellows, and international advisors across {departments.length} departments and {(site.wingsList || []).length} operational wings.
            </p>
            <div style={{ display: "flex", gap: "1.5rem", marginTop: "1.25rem" }}>
              <div><strong style={{ fontSize: "1.6rem", color: "var(--primary)" }}>{members.length}</strong><div className="muted" style={{ fontSize: "0.8rem" }}>Researchers</div></div>
              <div><strong style={{ fontSize: "1.6rem", color: "var(--primary)" }}>{departments.length}</strong><div className="muted" style={{ fontSize: "0.8rem" }}>Departments</div></div>
              <div><strong style={{ fontSize: "1.6rem", color: "var(--primary)" }}>{publications.length}</strong><div className="muted" style={{ fontSize: "0.8rem" }}>Outputs</div></div>
            </div>
          </div>

          <div className="grid-2">
            {[
              { to: "/about/vision-mission", title: "Vision & Mission", desc: "Five founding pillars: Research, Innovation, Trust, Collaboration, Mentorship." },
              { to: "/about/message", title: "Leadership Messages", desc: "Reflections from our Founder & PI and Co-Founder & Lab Director." },
              { to: "/about/hr", title: "Human Resource", desc: "Fair screening, structured tiers, and onboarding philosophy." },
              { to: "/administration", title: "Administrative Wings", desc: "Recruitment, Technical, Design & Media, Collaboration, and Finance wings." },
              { to: "/about/ethics-committee", title: "Ethics Committee", desc: "Independent review board overseeing clinical, data, and AI safety ethics." },
              { to: "/policies", title: "Lab Policies", desc: "Scientific integrity, CRediT authorship, privacy, and workspace governance." },
            ].map((card) => (
              <Link key={card.to} to={card.to} className="card card--accent-top" style={{ color: "inherit" }}>
                <h3 style={{ fontSize: "1.12rem", marginBottom: "0.35rem" }}>{card.title}</h3>
                <p className="muted" style={{ fontSize: "0.88rem", marginBottom: "0.75rem" }}>{card.desc}</p>
                <span className="btn--link">Explore <ArrowRight size={14} /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function VisionMissionPage() {
  const { site } = useData();
  const vm = site.visionMission || {};
  usePageMeta("Vision & Mission", `Vision and five core mission pillars of ${site.name}.`);

  return (
    <>
      <section className="page-header">
        <div className="site-container">
          <span className="eyebrow">About Us</span>
          <h1>Vision &amp; Mission</h1>
          <p className="section-lead">{site.motto}</p>
        </div>
      </section>

      <section className="band">
        <div className="site-container" style={{ maxWidth: 980 }}>
          <div className="card card--accent-top" style={{ marginBottom: "2rem" }}>
            <span className="eyebrow">Our Vision</span>
            <h2 style={{ fontSize: "1.65rem", marginBottom: "0.75rem" }}>Where We Aim</h2>
            <p style={{ fontSize: "1.06rem", lineHeight: 1.75, margin: 0 }}>{vm.vision}</p>
          </div>

          <span className="eyebrow">Our Mission Pillars</span>
          <div style={{ display: "grid", gap: "1rem", marginTop: "0.75rem" }}>
            {(vm.pillars || []).map((p, idx) => (
              <div key={p.title} className="pillar-row">
                <span className="pillar-num">{String(idx + 1).padStart(2, "0")}</span>
                <div>
                  <h3 style={{ fontSize: "1.18rem", marginBottom: "0.3rem" }}>{p.title}</h3>
                  <p className="muted" style={{ margin: 0, lineHeight: 1.65 }}>{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function MessagesPage() {
  const { site, members } = useData();
  const msgs = site.leadershipMessages || [];
  usePageMeta("Leadership Messages", `Messages from the Principal Investigator and Lab Director at ${site.name}.`);

  return (
    <>
      <section className="page-header">
        <div className="site-container">
          <span className="eyebrow">Leadership</span>
          <h1>Messages from Lab Leadership</h1>
          <p className="section-lead">Our founding vision for reproducible science, mentorship, and operational rigor.</p>
        </div>
      </section>

      <section className="band">
        <div className="site-container" style={{ display: "grid", gap: "3rem" }}>
          {msgs.map((msg) => {
            const person = members.find((m) => m.slug === msg.memberSlug);
            return (
              <article key={msg.roleLabel} className="card split-5-7">
                <div className="split-5-7__left">
                  <div className="portrait-box" style={{ maxWidth: 340 }}>
                    <img
                      src={person?.photo_url || "/assets/img/team/placeholder.svg"}
                      alt={person?.name || msg.roleLabel}
                      onError={(e) => { e.currentTarget.src = "/assets/img/team/placeholder.svg"; }}
                    />
                  </div>
                </div>
                <div className="split-5-7__right">
                  <span className="eyebrow">{msg.roleLabel}</span>
                  <h2 style={{ fontSize: "1.85rem", marginBottom: "0.3rem" }}>{person?.name || "CIKI Lab Leadership"}</h2>
                  <p className="muted" style={{ color: "var(--primary)", fontWeight: 600 }}>
                    {person?.role_title} · {person?.affiliation}
                  </p>
                  {(msg.paragraphs || []).map((p, i) => (
                    <p key={i} className="muted" style={{ lineHeight: 1.75 }}>{p}</p>
                  ))}
                  {person && (
                    <Link to={`/team/${person.slug}`} className="btn--link">
                      View Profile <ArrowRight size={15} />
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}

export function HrPage() {
  const { site, members } = useData();
  const hrTeam = members.filter((m) => m.is_hr_member || (m.wing_name || "").toLowerCase().includes("human resource"));
  const hr = site.hrGuidance || {};
  usePageMeta("Human Resource Management", `HR Team & Talent Operations at ${site.name}.`);

  return (
    <>
      <section className="page-header">
        <div className="site-container">
          <span className="eyebrow">Operations &amp; People</span>
          <h1>Human Resource Management</h1>
          <p className="section-lead">{hr.intro}</p>
        </div>
      </section>

      <section className="band">
        <div className="site-container split-36">
          <div>
            <span className="eyebrow">HR Policy &amp; Onboarding</span>
            <h2 className="section-h2" style={{ fontSize: "2rem" }}>{hr.heading}</h2>
            <div style={{ display: "grid", gap: "0.85rem", marginTop: "1rem" }}>
              {(hr.points || []).map((pt, i) => (
                <div key={i} style={{ display: "flex", gap: "0.65rem", alignItems: "flex-start" }}>
                  <CheckCircle2 size={18} color="var(--primary)" style={{ flexShrink: 0, marginTop: 3 }} />
                  <span className="muted" style={{ fontSize: "0.94rem", lineHeight: 1.6 }}>{pt}</span>
                </div>
              ))}
            </div>
            <div style={{ marginTop: "1.5rem" }}>
              <Link to="/join" className="btn btn--primary btn--sm">View Open Positions <ArrowRight size={15} /></Link>
            </div>
          </div>

          <div className="grid-2">
            {hrTeam.map((m) => (
              <Link key={m.slug} to={`/team/${m.slug}`} className="card card--accent-top" style={{ color: "inherit" }}>
                <span className="badge">{m.hr_role || m.badge}</span>
                <h3 style={{ marginTop: "0.75rem", marginBottom: "0.2rem" }}>{m.name}</h3>
                <p className="muted" style={{ fontSize: "0.88rem", marginBottom: "0.4rem" }}>{m.role_title}</p>
                <small className="muted">{m.affiliation}</small>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function AdministrationPage() {
  const { site, members } = useData();
  const wings = site.wingsList || [];
  usePageMeta("Administrative Wings", `Research facility administrative wings at ${site.name}.`);

  return (
    <>
      <section className="page-header">
        <div className="site-container">
          <span className="eyebrow">Governance &amp; Operations</span>
          <h1>Research Facility Administrative Wings</h1>
          <p className="section-lead">Cross-functional wings supporting recruitment, engineering infrastructure, media, partnerships, and finance.</p>
        </div>
      </section>

      <section className="band">
        <div className="site-container" style={{ display: "grid", gap: "2rem" }}>
          {wings.map((wing) => {
            const wingMembers = members.filter((m) => m.wing_name === wing);
            return (
              <div key={wing} className="card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem" }}>
                  <h2 style={{ fontSize: "1.4rem", margin: 0, display: "flex", alignItems: "center", gap: "0.55rem" }}>
                    <Users size={20} color="var(--primary)" /> {wing}
                  </h2>
                  <span className="badge badge--muted">{wingMembers.length} assigned</span>
                </div>
                {wingMembers.length === 0 ? (
                  <p className="muted" style={{ margin: 0 }}>Wing lead and coordinator appointments are open for the current term.</p>
                ) : (
                  <div className="grid-3">
                    {wingMembers.map((m) => (
                      <Link key={m.slug} to={`/team/${m.slug}`} className="card" style={{ padding: "1rem", color: "inherit", background: "var(--surface-2)" }}>
                        <span className="badge" style={{ marginBottom: "0.4rem" }}>{m.wing_role || m.badge}</span>
                        <strong style={{ display: "block" }}>{m.name}</strong>
                        <small className="muted" style={{ display: "block" }}>{m.role_title}</small>
                        <small className="muted">{m.affiliation}</small>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}

export function EthicsCommitteePage() {
  const { site, members } = useData();
  const committee = members.filter((m) => m.is_ethics_member);
  const ethics = site.ethicsStatement || {};
  usePageMeta("Research Ethics Committee", "CIKI Lab Research Ethics Approval Committee (CREAC).");

  return (
    <>
      <section className="page-header">
        <div className="site-container">
          <span className="eyebrow">Governance &amp; Compliance</span>
          <h1>Research Ethics Approval Committee</h1>
          <p className="section-lead">{ethics.intro}</p>
        </div>
      </section>

      <section className="band">
        <div className="site-container split-36">
          <div>
            <span className="eyebrow">Review Scope</span>
            <h2 className="section-h2" style={{ fontSize: "2rem" }}>{ethics.heading}</h2>
            <div style={{ display: "grid", gap: "0.85rem", marginTop: "1rem" }}>
              {(ethics.scopes || []).map((s, i) => (
                <div key={i} style={{ display: "flex", gap: "0.65rem" }}>
                  <ShieldCheck size={18} color="var(--emerald)" style={{ flexShrink: 0, marginTop: 3 }} />
                  <span className="muted" style={{ fontSize: "0.94rem", lineHeight: 1.6 }}>{s}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid-2">
            {committee.map((m) => (
              <Link key={m.slug} to={`/team/${m.slug}`} className="card card--accent-top" style={{ color: "inherit" }}>
                <span className="badge badge--emerald">{m.ethics_role || "Committee Member"}</span>
                <h3 style={{ marginTop: "0.75rem", marginBottom: "0.25rem" }}>{m.name}</h3>
                <p className="muted" style={{ fontSize: "0.88rem", marginBottom: "0.3rem" }}>{m.role_title}</p>
                <small className="muted">{m.affiliation}</small>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function PoliciesPage() {
  const { site } = useData();
  const sections = site.policiesSections || [];
  usePageMeta("Lab Policies", `Scientific integrity, privacy, and workspace policies at ${site.name}.`);

  return (
    <>
      <section className="page-header">
        <div className="site-container">
          <span className="eyebrow">Governance &amp; Standards</span>
          <h1>Lab Policies &amp; Ethics Guidelines</h1>
          <p className="section-lead">Standards binding every investigator, research assistant, trainee, and collaborator.</p>
        </div>
      </section>

      <section className="band">
        <div className="site-container" style={{ maxWidth: 960, display: "grid", gap: "1.25rem" }}>
          {sections.map((sec) => (
            <article key={sec.title} className="card card--accent-top">
              <h2 style={{ fontSize: "1.35rem", marginBottom: "0.5rem" }}>{sec.title}</h2>
              <p className="muted" style={{ margin: 0, lineHeight: 1.75 }}>{sec.body}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

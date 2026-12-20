import { Link } from "react-router-dom";
import usePageMeta from "../hooks/usePageMeta";
import Icon from "../components/Icon";
import { site } from "../data/site";
import { getMember, groupedTeam } from "../data/team";
import { departments } from "../data/departments";
import { positions } from "../data/positions";

const aboutStats = [
  { num: "[Year]", label: "Established" },
  { num: "[00+]", label: "Members" },
  { num: "[00+]", label: "Publications" },
];
const universities = [
  "[University 1]", "[University 2]", "[University 3]",
  "[University 4]", "[University 5]", "[University 6]",
];

export default function Home() {
  usePageMeta("Home", `${site.fullName}. ${site.tagline}`);
  const pi = getMember("principal-investigator");
  const groups = groupedTeam();

  return (
    <>
      {/* 1 — HERO */}
      <section className="hero">
        <div className="container hero__inner">
          <span className="badge">{site.short}</span>
          <h1 style={{ marginTop: 18 }}>Innovating <span className="grad">Artificial Intelligence</span> Research</h1>
          <p className="hero__sub">[Add your hero tagline here — one or two clear sentences about the lab's purpose and the impact you aim for.]</p>
          <div className="hero__actions">
            <Link to="/team" className="btn btn--primary">Meet the Team <Icon name="arrowRight" size={18} /></Link>
            <Link to="/publications" className="btn btn--ghost">View Publications</Link>
          </div>
        </div>
      </section>

      {/* 2 — ABOUT US */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">About Us</span>
            <h2>About {site.name}</h2>
            <p>[Add a short paragraph introducing {site.name} — when it was founded, what it studies, and the mission that drives your research.]</p>
          </div>
          <div className="stats" style={{ maxWidth: 720, margin: "0 auto" }}>
            {aboutStats.map((s) => (
              <div key={s.label} className="stat reveal">
                <div className="num">{s.num}</div>
                <div className="label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3 — FOUNDER / PRINCIPAL INVESTIGATOR */}
      <section className="section section--alt">
        <div className="container">
          <div className="split">
            <div className="portrait-frame reveal">
              <img src={pi.photo} alt={`Portrait of ${pi.name}`}
                onError={(e) => { e.currentTarget.src = "/assets/img/team/placeholder.svg"; }} />
            </div>
            <div className="reveal">
              <span className="eyebrow">Founder &amp; Principal Investigator</span>
              <h2>{pi.name}</h2>
              <p className="quote">“{pi.quote}”</p>
              <p className="muted">[Add a short paragraph introducing the Principal Investigator — background, research focus, and role at {site.name}.]</p>
              <Link to={`/team/${pi.slug}`} className="btn--link">View Full Profile <Icon name="arrowRight" size={16} /></Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4 — OUR TEAM MEMBERS (role categories) */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Our People</span>
            <h2>Our Team Members</h2>
            <p>Meet our interdisciplinary team behind the big ideas.</p>
          </div>
          <div className="grid auto-3">
            {groups.map((g) => (
              <Link key={g.title} to="/team" className="card cat-card reveal">
                <div>
                  <div className="cat-card__n">{String(g.members.length).padStart(2, "0")}</div>
                  <h3>{g.title}</h3>
                  <small>{g.members.length} member{g.members.length !== 1 ? "s" : ""}</small>
                </div>
                <span className="go"><Icon name="arrowRight" size={18} /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5 — RESEARCH DEPARTMENTS */}
      <section className="section section--alt">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">What We Study</span>
            <h2>Research Departments</h2>
            <p>The focus areas that organise our work and teams.</p>
          </div>
          <div className="grid auto-4">
            {departments.map((d) => (
              <article key={d.name} className="card reveal">
                <div className="card__icon"><Icon name={d.icon} /></div>
                <h3>{d.name}</h3>
                <p className="muted" style={{ marginBottom: 0 }}>{d.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6 — OPEN POSITIONS */}
      <section className="section">
        <div className="container">
          <div className="section-head left" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", maxWidth: "100%" }}>
            <div>
              <span className="eyebrow">Join Us</span>
              <h2 style={{ margin: 0 }}>Open Positions</h2>
            </div>
            <Link to="/open-positions" className="btn--link">All openings <Icon name="arrowRight" size={16} /></Link>
          </div>
          <div className="grid" style={{ gap: 16 }}>
            {positions.slice(0, 2).map((p) => (
              <article key={p.title} className="card position reveal">
                <div className="position__body">
                  <h3 style={{ marginBottom: 0 }}>{p.title}</h3>
                  <div className="position__meta">
                    <span className="badge badge--muted">{p.type}</span>
                    <span className="badge badge--muted">{p.location}</span>
                  </div>
                  <p className="position__desc">{p.desc}</p>
                </div>
                <Link to="/open-positions" className="btn btn--ghost">Details <Icon name="arrowRight" size={16} /></Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7 — COLLABORATED UNIVERSITIES */}
      <section className="section section--alt">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Our Network</span>
            <h2>Collaborated Universities</h2>
          </div>
          <div className="logo-row">
            {universities.map((u) => <span key={u}><Icon name="scholar" size={18} /> {u}</span>)}
          </div>
        </div>
      </section>

      {/* 8 — CTA */}
      <section className="section">
        <div className="container">
          <div className="cta-band reveal">
            <h2>Work with {site.name}</h2>
            <p>[Add a line inviting students, researchers, and partners to collaborate with your lab.]</p>
            <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
              <Link to="/contact" className="btn btn--primary">Get in Touch <Icon name="arrowRight" size={18} /></Link>
              <Link to="/open-positions" className="btn btn--ghost">See Open Positions</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

import { useParams, Link } from "react-router-dom";
import usePageMeta from "../hooks/usePageMeta";
import Icon from "../components/Icon";
import { getMember, teamMembers } from "../data/team";
import NotFound from "./NotFound";

const linkMeta = {
  email: { icon: "mail", label: "Email" },
  linkedin: { icon: "linkedin", label: "LinkedIn" },
  scholar: { icon: "scholar", label: "Scholar" },
  github: { icon: "github", label: "GitHub" },
  website: { icon: "globe", label: "Website" },
};

export default function MemberProfile() {
  const { slug } = useParams();
  const member = getMember(slug);
  if (!member) return <NotFound />;

  usePageMeta(member.name, `${member.role} — ${member.affiliation}. ${member.group} at Cognexa.`);

  const idx = teamMembers.findIndex((m) => m.slug === slug);
  const prev = idx > 0 ? teamMembers[idx - 1] : null;
  const next = idx < teamMembers.length - 1 ? teamMembers[idx + 1] : null;
  const bio = member.bio ? (Array.isArray(member.bio) ? member.bio : [member.bio]) : null;

  return (
    <>
      <section className="page-banner" style={{ textAlign: "left" }}>
        <div className="container">
          <nav className="breadcrumb" style={{ justifyContent: "flex-start" }} aria-label="Breadcrumb">
            <Link to="/">Home</Link><span aria-hidden="true">/</span>
            <Link to="/team">Team</Link><span aria-hidden="true">/</span>
            <span aria-current="page" style={{ color: "var(--text)" }}>{member.name}</span>
          </nav>
          <h1 style={{ margin: 0 }}>{member.name}</h1>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="profile-header">
            <img className="profile-header__photo"
              src={member.photo || "/assets/img/team/placeholder.svg"}
              alt={`Portrait of ${member.name}`}
              onError={(e) => { e.currentTarget.src = "/assets/img/team/placeholder.svg"; }}
              width="600" height="600" />
            <div>
              <span className="badge">{member.badge}</span>
              <h2 style={{ margin: "12px 0 4px" }}>{member.name}</h2>
              <p style={{ color: "var(--primary)", fontWeight: 600, margin: "0 0 4px" }}>{member.role}</p>
              <p className="muted" style={{ margin: 0 }}>{member.affiliation}</p>
              {member.links && (
                <div className="profile-links">
                  {Object.entries(member.links).map(([key, value]) => {
                    if (!value || value === "#") {
                      // still render a disabled-looking chip so the layout matches the design
                    }
                    const meta = linkMeta[key] || linkMeta.website;
                    const href = key === "email" ? (value.includes("@") ? `mailto:${value}` : "#") : value;
                    const ext = key !== "email";
                    return (
                      <a key={key} href={href} className="icon-btn"
                        {...(ext ? { target: "_blank", rel: "noreferrer noopener" } : {})}>
                        <Icon name={meta.icon} size={16} /> {meta.label}
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="profile-body">
            <h2>About</h2>
            {bio ? bio.map((p, i) => <p key={i} className="muted">{p}</p>)
              : <p className="muted">{member.name} is a {member.role} contributing to Cognexa as part of the {member.group} team. A detailed biography is coming soon.</p>}

            {member.interests?.length > 0 && (
              <>
                <h2>Research Interests</h2>
                <ul className="chips">{member.interests.map((t) => <li key={t}>{t}</li>)}</ul>
              </>
            )}

            <h2>Affiliation</h2>
            <p className="muted">{member.affiliation}</p>
          </div>

          <div className="profile-nav">
            <Link to="/team" className="btn btn--ghost"><Icon name="arrowLeft" size={18} /> Back to Team</Link>
            <div style={{ display: "flex", gap: 10 }}>
              {prev && <Link to={`/team/${prev.slug}`} className="icon-btn" title={prev.name}><Icon name="arrowLeft" size={16} /> Prev</Link>}
              {next && <Link to={`/team/${next.slug}`} className="icon-btn" title={next.name}>Next <Icon name="arrowRight" size={16} /></Link>}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

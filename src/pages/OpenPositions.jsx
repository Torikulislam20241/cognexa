import { useState } from "react";
import usePageMeta from "../hooks/usePageMeta";
import Icon from "../components/Icon";
import ApplyModal from "../components/ApplyModal";
import { positions } from "../data/positions";
import { site } from "../data/site";

export default function OpenPositions() {
  usePageMeta("Open Positions", `Open research positions and vacancies at ${site.name}.`);
  const [applyOpen, setApplyOpen] = useState(false);
  const [preset, setPreset] = useState("");

  const openApply = (positionTitle = "") => {
    setPreset(positionTitle);
    setApplyOpen(true);
  };

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1><span className="grad">Open Positions</span></h1>
          <p>Join our team — current openings for students, researchers, and collaborators.</p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: 900 }}>
          {positions.length === 0 ? (
            <p className="muted text-center" style={{ padding: "40px 0" }}>There are no open positions right now. Please check back later.</p>
          ) : (
            <div className="grid" style={{ gap: 18 }}>
              {positions.map((p) => (
                <article key={p.title} className="card position reveal">
                  <div className="position__body">
                    <h3 style={{ marginBottom: 0 }}>{p.title}</h3>
                    <div className="position__meta">
                      <span className="badge">{p.type}</span>
                      <span className="badge badge--muted"><Icon name="pin" size={12} /> {p.location}</span>
                    </div>
                    <p className="position__desc">{p.desc}</p>
                  </div>
                  <button type="button" className="btn btn--primary" onClick={() => openApply(p.title)}>
                    Apply <Icon name="arrowRight" size={16} />
                  </button>
                </article>
              ))}
            </div>
          )}

          <div className="cta-band reveal" style={{ marginTop: 40 }}>
            <h2>Don't see a fit?</h2>
            <p>[We're always open to motivated people. Email us and tell us how you'd like to contribute.]</p>
            <a href={`mailto:${site.email}`} className="btn btn--primary">
              <Icon name="mail" size={16} /> Email Us
            </a>
          </div>
        </div>
      </section>

      <ApplyModal open={applyOpen} onClose={() => setApplyOpen(false)} presetPosition={preset} />
    </>
  );
}

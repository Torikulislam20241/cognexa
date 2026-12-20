import { Link } from "react-router-dom";
import usePageMeta from "../hooks/usePageMeta";
import Icon from "../components/Icon";
import { site } from "../data/site";
import { pillars, spotlight, lifecycle } from "../data/research";

// Static demo/model data — placeholders. This section is a visual mock only.
const demoModels = ["[Model One]", "[Model Two]", "[Model Three]"];
const hfModels = [
  { name: "[your-org]/[Model-A]", task: "Fill-Mask", downloads: "[000k]", stars: "[000]", updated: "[2 days ago]" },
  { name: "[your-org]/[Model-B]", task: "Image Classification", downloads: "[00k]", stars: "[00]", updated: "[1 week ago]" },
  { name: "[your-org]/[Model-C]", task: "Object Detection", downloads: "[0k]", stars: "[00]", updated: "[3 weeks ago]" },
];
const recentPubs = [
  { tags: ["Q1 Journal", "Impact Factor [0.0]"], title: "[Recent publication title one]", meta: "[Venue], [Year] • [Authors]" },
  { tags: ["Top Conference", "[Field]"], title: "[Recent publication title two]", meta: "[Venue], [Year] • [Authors]" },
];
const tools = ["PyTorch", "TensorFlow", "HuggingFace", "Docker", "Kubernetes", "Ray", "WandB", "FastAPI", "React", "CUDA"];
const globalStats = [
  { num: "[00+]", label: "Partner Universities" },
  { num: "[000+]", label: "Citations Globally" },
  { num: "[$000k+]", label: "Research Grants" },
  { num: "[0+]", label: "Patents Filed" },
];

export default function Research() {
  usePageMeta("Research", `${site.name}'s research pillars, projects, and the lifecycle behind our work.`);

  return (
    <>
      {/* 1 — HERO */}
      <section className="hero">
        <div className="container hero__inner">
          <span className="badge"><Icon name="layers" size={14} /> Research &amp; Innovation</span>
          <h1 style={{ marginTop: 18 }}>The Frontiers of<br /><span className="grad">Machine Intelligence</span></h1>
          <p className="hero__sub">[Add a short intro about your research philosophy and the breadth of your work — from fundamental algorithms to real-world applications.]</p>
        </div>
      </section>

      {/* 2 — CORE RESEARCH PILLARS */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>Core Research Pillars</h2>
            <p>The focus areas defining our contribution to the global AI landscape.</p>
          </div>
          <div className="grid auto-3">
            {pillars.map((p) => (
              <article key={p.title} className="card reveal">
                <div className="card__icon"><Icon name={p.icon} /></div>
                <h3>{p.title}</h3>
                <p className="muted">{p.desc}</p>
                <ul className="chips" style={{ marginTop: 6 }}>{p.tags.map((t, ti) => <li key={ti}>{t}</li>)}</ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3 — EXPERIENCE OUR MODELS (static demo) */}
      <section className="section section--tint">
        <div className="container">
          <div className="section-head">
            <span className="badge badge--green"><Icon name="sparkle" size={13} /> Live Demo</span>
            <h2 style={{ marginTop: 14 }}>Experience Our Models</h2>
            <p>Test our models directly in your browser. (This is a static preview of the interface.)</p>
          </div>
          <div className="demo reveal">
            <div className="demo__grid">
              {/* sidebar */}
              <div>
                <p className="demo__label">Select Model</p>
                {demoModels.map((mname, i) => (
                  <div key={mname} className={`demo__model${i === 0 ? " active" : ""}`}>
                    <Icon name={i === 0 ? "chat" : i === 1 ? "scan" : "globe"} size={16} /> {mname}
                  </div>
                ))}
                <p className="demo__label" style={{ marginTop: 18 }}>Input Text</p>
                <div className="demo__input">
                  [Enter text to analyze…]
                  <span className="count">[000] chars</span>
                </div>
                <button className="btn btn--primary demo__run" type="button">▶ Run Inference</button>
              </div>
              {/* main */}
              <div className="demo__main">
                <div className="demo__status"><span className="dot" /> Model Loaded ([00Mb])</div>
                <div className="demo__results">
                  <div className="result">
                    <small>Sentiment</small>
                    <div className="val pos">[Positive]</div>
                    <div className="result__bar"><i style={{ width: "92%", background: "var(--green)" }} /></div>
                    <div className="conf">[92%] confidence</div>
                  </div>
                  <div className="result">
                    <small>Emotion</small>
                    <div className="val emo">[Hope / Joy]</div>
                    <div className="result__bar"><i style={{ width: "78%", background: "var(--primary-2)" }} /></div>
                    <div className="conf">[78%] confidence</div>
                  </div>
                </div>
                <div className="json-block">{`{
  "model": "[model-name]",
  "inference_time": "[0.000s]",
  "tokens": [00],
  "logits": [
    { "label": "[POSITIVE]", "score": [0.00] },
    { "label": "[NEUTRAL]",  "score": [0.00] },
    { "label": "[NEGATIVE]", "score": [0.00] }
  ]
}`}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 — PROJECT SPOTLIGHT */}
      <section className="section">
        <div className="container">
          <div className="split split--reverse">
            <div className="reveal">
              <span className="eyebrow">{spotlight.eyebrow}</span>
              <h2>{spotlight.title}</h2>
              <p className="muted">{spotlight.desc}</p>
              <div className="grid" style={{ gap: 14, marginBottom: 22 }}>
                {spotlight.points.map((pt) => (
                  <div key={pt.title} style={{ display: "flex", gap: 12 }}>
                    <span style={{ color: "var(--accent)", flex: "none", marginTop: 3 }}><Icon name="check" size={18} /></span>
                    <div><strong style={{ fontFamily: "var(--font-head)" }}>{pt.title}</strong>
                      <p className="muted" style={{ margin: 0 }}>{pt.desc}</p></div>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <Link to="/publications" className="btn btn--primary"><Icon name="book" size={16} /> Read Paper</Link>
                <a href="#" className="btn btn--ghost"><Icon name="code" size={16} /> View Code</a>
              </div>
            </div>
            <div className="spotlight-panel reveal">
              <div className="spotlight-tiles">
                <i style={{ background: "rgba(239,68,68,0.35)" }} />
                <i style={{ background: "rgba(59,130,246,0.3)" }} />
                <i style={{ background: "rgba(34,197,94,0.28)" }} />
                <i style={{ background: "rgba(234,179,8,0.3)" }} />
              </div>
              <div className="spotlight-acc">
                <div className="bar"><i style={{ width: spotlight.accuracy === "[00%]" ? "60%" : spotlight.accuracy }} /></div>
                <small>Accuracy: {spotlight.accuracy}</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5 — OPEN SOURCE CONTRIBUTIONS */}
      <section className="section section--alt">
        <div className="container">
          <div className="section-head left" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", maxWidth: "100%" }}>
            <div>
              <h2 style={{ margin: 0 }}>Open Source Contributions</h2>
              <p style={{ marginTop: 8 }}>[We share our pre-trained models and datasets publicly for the community to build upon.]</p>
            </div>
            <a href="#" className="btn--link">Visit Model Hub <Icon name="arrowRight" size={16} /></a>
          </div>
          <div className="grid auto-3">
            {hfModels.map((m) => (
              <div key={m.name} className="hf-card reveal">
                <div className="hf-card__top">
                  <span className="hf-card__name"><Icon name="layers" size={15} /> {m.name}</span>
                  <span className="badge badge--muted">{m.task}</span>
                </div>
                <div className="hf-card__meta">
                  <span><Icon name="download" size={14} /> {m.downloads}</span>
                  <span><Icon name="star" size={14} /> {m.stars}</span>
                  <span className="muted">Updated {m.updated}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6 — RECENT PUBLICATIONS */}
      <section className="section">
        <div className="container">
          <div className="section-head left" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", maxWidth: "100%" }}>
            <h2 style={{ margin: 0 }}>Recent Publications</h2>
            <Link to="/publications" className="btn--link">View All Archives <Icon name="arrowRight" size={16} /></Link>
          </div>
          {recentPubs.map((p, i) => (
            <div key={i} className="pub-row reveal">
              <div>
                <div className="pub-row__tags">{p.tags.map((t) => <span key={t} className="badge badge--muted">{t}</span>)}</div>
                <h3 className="pub-row__title">{p.title}</h3>
                <div className="pub-row__meta">{p.meta}</div>
              </div>
              <span className="share"><Icon name="share" size={16} /></span>
            </div>
          ))}
        </div>
      </section>

      {/* 7 — POWERED BY INDUSTRY STANDARD TOOLS */}
      <section className="section section--alt" style={{ paddingTop: "clamp(32px,4vw,48px)", paddingBottom: "clamp(32px,4vw,48px)" }}>
        <div className="container">
          <p className="text-center eyebrow" style={{ display: "block" }}>Powered by Industry-Standard Tools</p>
          <div className="logo-row">
            {tools.map((t, i) => <span key={i}>{t}</span>)}
          </div>
        </div>
      </section>

      {/* 8 — GLOBAL IMPACT / COLLABORATION NETWORK */}
      <section className="section">
        <div className="container">
          <div className="split">
            <div className="reveal">
              <span className="eyebrow">Global Impact</span>
              <h2>A Network of <span className="grad">Collaboration</span></h2>
              <p className="muted">[Describe your global collaborations — partner labs, student exchanges, joint grants, and cross-border projects.]</p>
              <div className="stats" style={{ textAlign: "left", marginTop: 24, gridTemplateColumns: "1fr 1fr" }}>
                {globalStats.map((s) => (
                  <div key={s.label} className="stat">
                    <div className="num" style={{ fontSize: "clamp(1.4rem,3vw,2rem)" }}>{s.num}</div>
                    <div className="label">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="collab reveal" aria-hidden="true">
              <svg viewBox="0 0 480 300" xmlns="http://www.w3.org/2000/svg">
                <g stroke="#3b82f6" strokeOpacity="0.4" strokeWidth="1.5">
                  <line x1="240" y1="150" x2="90" y2="70" /><line x1="240" y1="150" x2="400" y2="60" />
                  <line x1="240" y1="150" x2="60" y2="210" /><line x1="240" y1="150" x2="420" y2="220" />
                  <line x1="240" y1="150" x2="200" y2="40" /><line x1="240" y1="150" x2="300" y2="260" />
                </g>
                <g fill="#3b82f6">
                  <circle cx="90" cy="70" r="5" /><circle cx="400" cy="60" r="5" /><circle cx="60" cy="210" r="5" />
                  <circle cx="420" cy="220" r="5" /><circle cx="200" cy="40" r="5" /><circle cx="300" cy="260" r="5" />
                </g>
                <circle cx="240" cy="150" r="10" fill="#8b5cf6" />
                <circle cx="240" cy="150" r="20" fill="none" stroke="#8b5cf6" strokeOpacity="0.4" />
                <text x="240" y="185" textAnchor="middle" fill="#97a1b0" fontFamily="Poppins, sans-serif" fontSize="12">[HQ — Dhaka]</text>
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* 9 — THE RESEARCH LIFECYCLE */}
      <section className="section section--alt">
        <div className="container">
          <div className="section-head"><h2>The Research Lifecycle</h2></div>
          <div className="grid auto-4">
            {lifecycle.map((l) => (
              <article key={l.title} className="card reveal text-center">
                <div className="card__icon" style={{ margin: "0 auto 16px" }}><Icon name={l.icon} /></div>
                <h3>{l.title}</h3>
                <p className="muted" style={{ margin: 0, fontSize: "0.8rem", letterSpacing: "0.06em", textTransform: "uppercase" }}>{l.phase}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

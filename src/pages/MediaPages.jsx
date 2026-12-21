import { useMemo, useState } from "react";
import { ArrowRight, Calendar, MapPin, Search } from "lucide-react";
import usePageMeta from "../hooks/usePageMeta";
import { useData } from "../context/DataContext";
import Modal from "../components/Modal";

export function NewsPage() {
  const { newsEvents } = useData();
  const [cat, setCat] = useState("All");
  const [search, setSearch] = useState("");
  const [active, setActive] = useState(null);
  usePageMeta("Newsroom", "Latest announcements, publications, conferences, and achievements from CIKI Lab.");

  const categories = ["All", "Conference", "Workshop", "Publication", "Achievement"];
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return newsEvents.filter((item) => {
      if (cat !== "All" && item.category !== cat) return false;
      if (q && !`${item.title} ${item.summary} ${item.content}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [newsEvents, cat, search]);

  return (
    <>
      <section className="page-header">
        <div className="site-container">
          <span className="eyebrow">Newsroom</span>
          <h1>Latest News &amp; Lab Updates</h1>
          <p className="section-lead">Follow breakthroughs, accepted papers, workshops, and cohort announcements.</p>
        </div>
      </section>

      <section className="band">
        <div className="site-container">
          <div className="filter-bar">
            <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
              {categories.map((c) => (
                <button key={c} type="button" className={`pill-filter${cat === c ? " active" : ""}`} onClick={() => setCat(c)}>
                  {c}
                </button>
              ))}
            </div>
            <div style={{ position: "relative", marginLeft: "auto", flex: "1 1 240px", maxWidth: 320 }}>
              <Search size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-dim)" }} />
              <input className="input" style={{ paddingLeft: "2.35rem" }} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search news..." />
            </div>
          </div>

          <div className="grid-3">
            {filtered.map((item) => (
              <article key={item.slug} className="news-card">
                <div className="news-card__media">
                  <img src={item.image_url || "/assets/img/hero.svg"} alt={item.title} />
                </div>
                <div className="news-card__body">
                  <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                    <span className="badge">{item.category}</span>
                    <small className="muted mono">{item.published_date}</small>
                  </div>
                  <h3 style={{ fontSize: "1.12rem", marginBottom: "0.25rem" }}>{item.title}</h3>
                  <p className="muted" style={{ fontSize: "0.88rem", flex: 1 }}>{item.summary}</p>
                  <button type="button" className="btn--link" style={{ background: "none", border: "none", padding: 0, cursor: "pointer", alignSelf: "flex-start" }} onClick={() => setActive(item)}>
                    Read More <ArrowRight size={14} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Modal open={Boolean(active)} onClose={() => setActive(null)} title={active?.title}>
        {active && (
          <div style={{ display: "grid", gap: "1rem" }}>
            <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", alignItems: "center" }}>
              <span className="badge">{active.category}</span>
              <span className="muted mono" style={{ fontSize: "0.82rem" }}>{active.published_date}</span>
              <span className="muted" style={{ fontSize: "0.82rem" }}>By {active.author_name}</span>
            </div>
            {active.image_url && <img src={active.image_url} alt={active.title} style={{ borderRadius: "0.85rem", maxHeight: 260, width: "100%", objectFit: "cover" }} />}
            <p style={{ lineHeight: 1.75, margin: 0 }}>{active.content || active.summary}</p>
          </div>
        )}
      </Modal>
    </>
  );
}

export function EventsPage() {
  const { newsEvents } = useData();
  const events = newsEvents.filter((n) => n.kind === "event" || ["Conference", "Workshop"].includes(n.category));
  const [active, setActive] = useState(null);
  usePageMeta("Events & Workshops", "Symposiums, seminars, and hands-on research workshops hosted by CIKI Lab.");

  return (
    <>
      <section className="page-header">
        <div className="site-container">
          <span className="eyebrow">Calendar</span>
          <h1>Events &amp; Workshops</h1>
          <p className="section-lead">Research symposiums, technical workshops, and interdisciplinary seminars.</p>
        </div>
      </section>

      <section className="band">
        <div className="site-container grid-2">
          {events.map((ev) => (
            <article key={ev.slug} className="card card--accent-top" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "1rem" }}>
              <div>
                <div style={{ display: "flex", gap: "0.6rem", alignItems: "center", marginBottom: "0.7rem" }}>
                  <span className="badge">{ev.category}</span>
                  <span className="muted mono" style={{ fontSize: "0.82rem", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                    <Calendar size={14} /> {ev.published_date}
                  </span>
                </div>
                <h2 style={{ fontSize: "1.35rem", marginBottom: "0.5rem" }}>{ev.title}</h2>
                <p className="muted" style={{ lineHeight: 1.65 }}>{ev.summary}</p>
                {ev.event_location && (
                  <p className="muted" style={{ fontSize: "0.84rem", display: "flex", alignItems: "center", gap: "0.4rem", margin: 0 }}>
                    <MapPin size={14} color="var(--primary)" /> {ev.event_location}
                  </p>
                )}
              </div>
              <button type="button" className="btn btn--primary btn--sm" style={{ alignSelf: "flex-start" }} onClick={() => setActive(ev)}>
                Read Event Details <ArrowRight size={14} />
              </button>
            </article>
          ))}
        </div>
      </section>

      <Modal open={Boolean(active)} onClose={() => setActive(null)} title={active?.title}>
        {active && (
          <div style={{ display: "grid", gap: "1rem" }}>
            <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
              <span className="badge">{active.category}</span>
              <span className="badge badge--muted">{active.published_date}</span>
              {active.event_location && <span className="badge badge--emerald">{active.event_location}</span>}
            </div>
            <p style={{ lineHeight: 1.75, margin: 0 }}>{active.content || active.summary}</p>
          </div>
        )}
      </Modal>
    </>
  );
}

export function GalleryPage() {
  const { albums } = useData();
  const [search, setSearch] = useState("");
  const [activeAlbum, setActiveAlbum] = useState(null);
  usePageMeta("Photo Gallery", "Visual archive of CIKI Lab symposiums, prototyping labs, and fieldwork.");

  const filtered = albums.filter((a) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${a.title} ${a.category} ${a.description}`.toLowerCase().includes(q);
  });

  return (
    <>
      <section className="page-header">
        <div className="site-container">
          <span className="eyebrow">Media Archive</span>
          <h1>Photo Gallery</h1>
          <p className="section-lead">Albums from our research symposiums, edge-hardware benches, and fieldwork captures.</p>
        </div>
      </section>

      <section className="band">
        <div className="site-container">
          <div className="filter-bar">
            <div style={{ position: "relative", maxWidth: 380, width: "100%" }}>
              <Search size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-dim)" }} />
              <input className="input" style={{ paddingLeft: "2.35rem" }} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search gallery albums..." />
            </div>
          </div>

          <div className="grid-3">
            {filtered.map((a) => (
              <article key={a.slug} className="news-card">
                <div className="news-card__media">
                  <img src={a.cover_url || "/assets/img/hero.svg"} alt={a.title} />
                </div>
                <div className="news-card__body">
                  <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                    <span className="badge">{a.category}</span>
                    <small className="muted mono">{a.album_date}</small>
                  </div>
                  <h3 style={{ fontSize: "1.12rem", marginBottom: "0.25rem" }}>{a.title}</h3>
                  <p className="muted" style={{ fontSize: "0.86rem", flex: 1 }}>{a.description}</p>
                  <button type="button" className="btn btn--ghost btn--sm" style={{ alignSelf: "flex-start" }} onClick={() => setActiveAlbum(a)}>
                    Open Album ({(a.photos || []).length} photos)
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Modal open={Boolean(activeAlbum)} onClose={() => setActiveAlbum(null)} title={activeAlbum?.title} maxWidth={820}>
        {activeAlbum && (
          <div style={{ display: "grid", gap: "1rem" }}>
            <p className="muted" style={{ margin: 0 }}>{activeAlbum.description}</p>
            <div className="grid-2">
              {(activeAlbum.photos || []).map((ph, idx) => (
                <figure key={idx} style={{ margin: 0 }}>
                  <img src={ph.url} alt={ph.caption || activeAlbum.title} style={{ borderRadius: "0.75rem", width: "100%", aspectRatio: "16/10", objectFit: "cover", border: "1px solid var(--border)" }} />
                  {ph.caption && <figcaption className="muted" style={{ fontSize: "0.8rem", marginTop: "0.4rem" }}>{ph.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

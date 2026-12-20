import { useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";

export default function CmsManager({
  userRole,
  cmsData,
  onRefresh,
  onNotify,
}) {
  const [tab, setTab] = useState("publications");
  const { departments = [], members = [], publications = [], newsEvents = [], positions = [], site = {} } = cmsData;

  const [pubForm, setPubForm] = useState({
    title: "",
    pub_type: "JOURNAL",
    status: "Published online",
    year: new Date().getFullYear(),
    venue: "",
    authors: "",
    department_slugs: "",
    citations: 0,
    doi_url: "",
    abstract: "",
  });

  const [newsForm, setNewsForm] = useState({
    kind: "news",
    category: "Announcement",
    title: "",
    summary: "",
    content: "",
    published_date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    event_location: "",
  });

  const [posForm, setPosForm] = useState({
    title: "",
    type: "Research Fellowship",
    membership_tier: "General membership",
    location: "Dhaka / Hybrid",
    department_slug: departments[0]?.slug || "",
    status: "Open",
    summary: "",
  });

  const [deptForm, setDeptForm] = useState({
    slug: "",
    name: "",
    short_desc: "",
    lead_name: "",
    tags: "",
  });

  const [siteForm, setSiteForm] = useState({
    tagline: site.tagline || "",
    motto: site.motto || "",
    email: site.email || "",
    phone: site.phone || "",
  });

  const saveResource = async (resource, body, resetFn) => {
    try {
      const res = await fetch(`/api/content?resource=${resource}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Save failed.");
      onNotify(true, `Saved ${resource} entry.`);
      resetFn?.();
      await onRefresh();
    } catch (err) {
      onNotify(false, err.message);
    }
  };

  const deleteResource = async (resource, id) => {
    if (!window.confirm("Delete this entry permanently?")) return;
    try {
      const res = await fetch(`/api/content?resource=${resource}&id=${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Delete failed.");
      onNotify(true, "Entry deleted.");
      await onRefresh();
    } catch (err) {
      onNotify(false, err.message);
    }
  };

  const approvePub = async (id, approval_status) => {
    try {
      const res = await fetch("/api/content?resource=publications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ id, approval_status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed.");
      onNotify(true, `Publication marked as ${approval_status}.`);
      await onRefresh();
    } catch (err) {
      onNotify(false, err.message);
    }
  };

  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <div className="tabs" style={{ flexWrap: "wrap" }}>
        <button type="button" className={`tab-btn${tab === "publications" ? " active" : ""}`} onClick={() => setTab("publications")}>
          Publications ({publications.length})
        </button>
        <button type="button" className={`tab-btn${tab === "news" ? " active" : ""}`} onClick={() => setTab("news")}>
          News &amp; Events ({newsEvents.length})
        </button>
        {["admin", "hr"].includes(userRole) && (
          <button type="button" className={`tab-btn${tab === "positions" ? " active" : ""}`} onClick={() => setTab("positions")}>
            Open Positions ({positions.length})
          </button>
        )}
        {userRole === "admin" && (
          <>
            <button type="button" className={`tab-btn${tab === "departments" ? " active" : ""}`} onClick={() => setTab("departments")}>
              Departments ({departments.length})
            </button>
            <button type="button" className={`tab-btn${tab === "site" ? " active" : ""}`} onClick={() => setTab("site")}>
              Site Settings
            </button>
          </>
        )}
      </div>

      {tab === "publications" && (
        <>
          <form
            className="card card--accent-top"
            onSubmit={(e) => {
              e.preventDefault();
              saveResource("publications", pubForm, () =>
                setPubForm({ ...pubForm, title: "", venue: "", authors: "", doi_url: "", abstract: "", citations: 0 })
              );
            }}
            style={{ display: "grid", gap: "0.9rem" }}
          >
            <h3 style={{ margin: 0 }}>Publish / Add Research Output</h3>
            <div className="grid-3" style={{ gap: "0.85rem" }}>
              <div style={{ gridColumn: "span 2" }}>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Title *</label>
                <input className="input" required value={pubForm.title} onChange={(e) => setPubForm({ ...pubForm, title: e.target.value })} />
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Year</label>
                <input className="input" type="number" value={pubForm.year} onChange={(e) => setPubForm({ ...pubForm, year: Number(e.target.value) })} />
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Type</label>
                <select className="select" value={pubForm.pub_type} onChange={(e) => setPubForm({ ...pubForm, pub_type: e.target.value })}>
                  <option value="JOURNAL">JOURNAL</option>
                  <option value="CONFERENCE">CONFERENCE</option>
                  <option value="BOOK_CHAPTER">BOOK_CHAPTER</option>
                  <option value="PATENT">PATENT</option>
                </select>
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Status</label>
                <select className="select" value={pubForm.status} onChange={(e) => setPubForm({ ...pubForm, status: e.target.value })}>
                  <option value="Published online">Published online</option>
                  <option value="Published">Published</option>
                  <option value="Accepted">Accepted</option>
                  <option value="Under review">Under review</option>
                  <option value="Filed">Filed</option>
                </select>
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Citations</label>
                <input className="input" type="number" min="0" value={pubForm.citations} onChange={(e) => setPubForm({ ...pubForm, citations: Number(e.target.value) })} />
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Authors (comma-separated)</label>
                <input className="input" value={pubForm.authors} onChange={(e) => setPubForm({ ...pubForm, authors: e.target.value })} placeholder="Author A, Author B" />
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Venue *</label>
                <input className="input" required value={pubForm.venue} onChange={(e) => setPubForm({ ...pubForm, venue: e.target.value })} />
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Department Slugs (comma-separated)</label>
                <input className="input" value={pubForm.department_slugs} onChange={(e) => setPubForm({ ...pubForm, department_slugs: e.target.value })} placeholder="biomedical-imaging, computer-vision" />
              </div>
            </div>
            <div>
              <label className="muted" style={{ fontSize: "0.76rem" }}>Abstract</label>
              <textarea className="textarea" rows={2} value={pubForm.abstract} onChange={(e) => setPubForm({ ...pubForm, abstract: e.target.value })} />
            </div>
            <button type="submit" className="btn btn--primary btn--sm" style={{ justifySelf: "start" }}>
              <Plus size={14} /> Save Publication
            </button>
          </form>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Output</th>
                  <th>Year / Venue</th>
                  <th>Approval</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {publications.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <strong>{p.title}</strong>
                      <div className="muted" style={{ fontSize: "0.78rem" }}>{p.pub_type} · {p.status} · {p.citations} citations</div>
                    </td>
                    <td>{p.year}<div className="muted" style={{ fontSize: "0.78rem" }}>{p.venue}</div></td>
                    <td>
                      <span className={`badge ${p.approval_status === "approved" ? "badge--emerald" : p.approval_status === "pending" ? "badge--amber" : "badge--rose"}`}>
                        {p.approval_status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        {p.approval_status !== "approved" && (
                          <button type="button" className="btn btn--primary btn--sm" onClick={() => approvePub(p.id, "approved")} title="Approve">
                            <Check size={14} /> Approve
                          </button>
                        )}
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => deleteResource("publications", p.id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "news" && (
        <>
          <form
            className="card card--accent-top"
            onSubmit={(e) => {
              e.preventDefault();
              saveResource("news_events", newsForm, () =>
                setNewsForm({ ...newsForm, title: "", summary: "", content: "", event_location: "" })
              );
            }}
            style={{ display: "grid", gap: "0.85rem" }}
          >
            <h3 style={{ margin: 0 }}>Publish News or Event</h3>
            <div className="grid-3" style={{ gap: "0.85rem" }}>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Kind</label>
                <select className="select" value={newsForm.kind} onChange={(e) => setNewsForm({ ...newsForm, kind: e.target.value })}>
                  <option value="news">News</option>
                  <option value="event">Event</option>
                </select>
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Category</label>
                <select className="select" value={newsForm.category} onChange={(e) => setNewsForm({ ...newsForm, category: e.target.value })}>
                  <option value="Announcement">Announcement</option>
                  <option value="Conference">Conference</option>
                  <option value="Workshop">Workshop</option>
                  <option value="Publication">Publication</option>
                  <option value="Achievement">Achievement</option>
                </select>
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Display Date</label>
                <input className="input" value={newsForm.published_date} onChange={(e) => setNewsForm({ ...newsForm, published_date: e.target.value })} />
              </div>
            </div>
            <input className="input" required placeholder="Headline *" value={newsForm.title} onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })} />
            <input className="input" placeholder="Short summary" value={newsForm.summary} onChange={(e) => setNewsForm({ ...newsForm, summary: e.target.value })} />
            <textarea className="textarea" rows={3} placeholder="Full story / event details" value={newsForm.content} onChange={(e) => setNewsForm({ ...newsForm, content: e.target.value })} />
            <button type="submit" className="btn btn--primary btn--sm" style={{ justifySelf: "start" }}><Plus size={14} /> Publish Item</button>
          </form>

          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Title</th><th>Category</th><th>Date</th><th>Action</th></tr></thead>
              <tbody>
                {newsEvents.map((n) => (
                  <tr key={n.id}>
                    <td><strong>{n.title}</strong></td>
                    <td><span className="badge badge--muted">{n.kind} · {n.category}</span></td>
                    <td>{n.published_date}</td>
                    <td><button type="button" className="btn btn--ghost btn--sm" onClick={() => deleteResource("news_events", n.id)}><Trash2 size={14} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "positions" && (
        <>
          <form
            className="card card--accent-top"
            onSubmit={(e) => {
              e.preventDefault();
              saveResource("positions", posForm, () => setPosForm({ ...posForm, title: "", summary: "" }));
            }}
            style={{ display: "grid", gap: "0.85rem" }}
          >
            <h3 style={{ margin: 0 }}>Create Recruitment Track / Open Position</h3>
            <div className="grid-3" style={{ gap: "0.85rem" }}>
              <input className="input" required placeholder="Position title *" value={posForm.title} onChange={(e) => setPosForm({ ...posForm, title: e.target.value })} />
              <input className="input" placeholder="Type (e.g. Fellowship)" value={posForm.type} onChange={(e) => setPosForm({ ...posForm, type: e.target.value })} />
              <select className="select" value={posForm.status} onChange={(e) => setPosForm({ ...posForm, status: e.target.value })}>
                <option value="Open">Open</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
            <textarea className="textarea" rows={2} placeholder="Role summary" value={posForm.summary} onChange={(e) => setPosForm({ ...posForm, summary: e.target.value })} />
            <button type="submit" className="btn btn--primary btn--sm" style={{ justifySelf: "start" }}><Plus size={14} /> Save Position</button>
          </form>

          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Title</th><th>Type</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {positions.map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.title}</strong></td>
                    <td>{p.type}</td>
                    <td><span className="badge badge--emerald">{p.status}</span></td>
                    <td><button type="button" className="btn btn--ghost btn--sm" onClick={() => deleteResource("positions", p.id)}><Trash2 size={14} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "departments" && userRole === "admin" && (
        <>
          <form
            className="card card--accent-top"
            onSubmit={(e) => {
              e.preventDefault();
              saveResource("departments", deptForm, () => setDeptForm({ slug: "", name: "", short_desc: "", lead_name: "", tags: "" }));
            }}
            style={{ display: "grid", gap: "0.85rem" }}
          >
            <h3 style={{ margin: 0 }}>Add / Update Research Department</h3>
            <div className="grid-2" style={{ gap: "0.85rem" }}>
              <input className="input" required placeholder="Department Name *" value={deptForm.name} onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })} />
              <input className="input" placeholder="Lead Name" value={deptForm.lead_name} onChange={(e) => setDeptForm({ ...deptForm, lead_name: e.target.value })} />
            </div>
            <input className="input" placeholder="Short description" value={deptForm.short_desc} onChange={(e) => setDeptForm({ ...deptForm, short_desc: e.target.value })} />
            <input className="input" placeholder="Tags (comma-separated)" value={deptForm.tags} onChange={(e) => setDeptForm({ ...deptForm, tags: e.target.value })} />
            <button type="submit" className="btn btn--primary btn--sm" style={{ justifySelf: "start" }}><Plus size={14} /> Save Department</button>
          </form>

          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Department</th><th>Lead</th><th>Members</th></tr></thead>
              <tbody>
                {departments.map((d) => (
                  <tr key={d.id}>
                    <td><strong>{d.name}</strong><div className="muted" style={{ fontSize: "0.78rem" }}>{d.slug}</div></td>
                    <td>{d.lead_name}</td>
                    <td>{members.filter((m) => (m.department_slugs || []).includes(d.slug)).length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "site" && userRole === "admin" && (
        <form
          className="card card--accent-top"
          onSubmit={(e) => {
            e.preventDefault();
            saveResource("site", siteForm);
          }}
          style={{ display: "grid", gap: "0.9rem" }}
        >
          <h3 style={{ margin: 0 }}>Global Site Settings</h3>
          <div className="grid-2" style={{ gap: "0.85rem" }}>
            <div>
              <label className="muted" style={{ fontSize: "0.76rem" }}>Contact Email</label>
              <input className="input" value={siteForm.email} onChange={(e) => setSiteForm({ ...siteForm, email: e.target.value })} />
            </div>
            <div>
              <label className="muted" style={{ fontSize: "0.76rem" }}>Phone</label>
              <input className="input" value={siteForm.phone} onChange={(e) => setSiteForm({ ...siteForm, phone: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="muted" style={{ fontSize: "0.76rem" }}>Tagline</label>
            <input className="input" value={siteForm.tagline} onChange={(e) => setSiteForm({ ...siteForm, tagline: e.target.value })} />
          </div>
          <div>
            <label className="muted" style={{ fontSize: "0.76rem" }}>Lab Motto</label>
            <input className="input" value={siteForm.motto} onChange={(e) => setSiteForm({ ...siteForm, motto: e.target.value })} />
          </div>
          <button type="submit" className="btn btn--primary btn--sm" style={{ justifySelf: "start" }}>Save Settings</button>
        </form>
      )}
    </div>
  );
}

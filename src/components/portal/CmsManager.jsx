import { useState } from "react";
import { Check, Edit3, Plus, Trash2, X } from "lucide-react";
import ImageUploader from "./ImageUploader";

const EMPTY_MEMBER = {
  slug: "",
  name: "",
  role_title: "",
  group_name: "General Members",
  membership_tier: "General Member",
  badge: "General Member",
  affiliation: "IUBAT",
  sub_lab: "",
  wing_name: "",
  wing_role: "",
  is_advisor: false,
  is_ethics_member: false,
  ethics_role: "",
  is_hr_member: false,
  hr_role: "",
  photo_url: "/assets/img/team/placeholder.svg",
  quote: "",
  bio: "",
  interests: "",
  department_slugs: "",
  email: "",
  orcid: "",
  scholar: "",
  website: "",
  linkedin: "",
  sort_order: 50,
};

export default function CmsManager({
  userRole,
  cmsData,
  onRefresh,
  onNotify,
}) {
  const [tab, setTab] = useState("members");
  const {
    departments = [],
    members = [],
    publications = [],
    newsEvents = [],
    positions = [],
    albums = [],
    site = {},
  } = cmsData;

  const [memberForm, setMemberForm] = useState(EMPTY_MEMBER);
  const [albumForm, setAlbumForm] = useState({
    slug: "",
    title: "",
    category: "Lab Life",
    album_date: "2026",
    description: "",
    cover_url: "/assets/img/hero.svg",
    photos: [],
  });
  const [newAlbumPhotoUrl, setNewAlbumPhotoUrl] = useState("");
  const [newAlbumPhotoCaption, setNewAlbumPhotoCaption] = useState("");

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
    image_url: "/assets/img/projects/placeholder.svg",
  });

  const [posForm, setPosForm] = useState({
    title: "",
    type: "General membership",
    membership_tier: "General Member",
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

  const editMember = (m) => {
    setMemberForm({
      slug: m.slug,
      name: m.name || "",
      role_title: m.role_title || "",
      group_name: m.group_name || "General Members",
      membership_tier: m.membership_tier || "General Member",
      badge: m.badge || "General Member",
      affiliation: m.affiliation || "",
      sub_lab: m.sub_lab || "",
      wing_name: m.wing_name || "",
      wing_role: m.wing_role || "",
      is_advisor: Boolean(m.is_advisor),
      is_ethics_member: Boolean(m.is_ethics_member),
      ethics_role: m.ethics_role || "",
      is_hr_member: Boolean(m.is_hr_member),
      hr_role: m.hr_role || "",
      photo_url: m.photo_url || "/assets/img/team/placeholder.svg",
      quote: m.quote || "",
      bio: Array.isArray(m.bio) ? m.bio.join("\n\n") : m.bio || "",
      interests: Array.isArray(m.interests) ? m.interests.join(", ") : "",
      department_slugs: Array.isArray(m.department_slugs) ? m.department_slugs.join(", ") : "",
      email: m.links?.email || "",
      orcid: m.links?.orcid || "",
      scholar: m.links?.scholar || "",
      website: m.links?.website || "",
      linkedin: m.links?.linkedin || "",
      sort_order: m.sort_order ?? 50,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submitMember = async (e) => {
    e.preventDefault();
    const bioArr = memberForm.bio
      .split(/\n{2,}/)
      .map((s) => s.trim())
      .filter(Boolean);
    await saveResource(
      "members",
      {
        slug: memberForm.slug,
        name: memberForm.name,
        role_title: memberForm.role_title,
        group_name: memberForm.group_name,
        membership_tier: memberForm.membership_tier,
        badge: memberForm.badge,
        affiliation: memberForm.affiliation,
        sub_lab: memberForm.sub_lab,
        wing_name: memberForm.wing_name,
        wing_role: memberForm.wing_role,
        is_advisor: memberForm.is_advisor,
        is_ethics_member: memberForm.is_ethics_member,
        ethics_role: memberForm.ethics_role,
        is_hr_member: memberForm.is_hr_member,
        hr_role: memberForm.hr_role,
        photo_url: memberForm.photo_url,
        quote: memberForm.quote,
        bio: bioArr,
        interests: memberForm.interests,
        department_slugs: memberForm.department_slugs,
        sort_order: memberForm.sort_order,
        links: {
          email: memberForm.email,
          orcid: memberForm.orcid,
          scholar: memberForm.scholar,
          website: memberForm.website,
          linkedin: memberForm.linkedin,
        },
      },
      () => setMemberForm(EMPTY_MEMBER)
    );
  };

  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <div className="tabs" style={{ flexWrap: "wrap", borderRadius: "1rem" }}>
        {["admin", "hr"].includes(userRole) && (
          <button type="button" className={`tab-btn${tab === "members" ? " active" : ""}`} onClick={() => setTab("members")}>
            Team &amp; Advisors ({members.length})
          </button>
        )}
        <button type="button" className={`tab-btn${tab === "publications" ? " active" : ""}`} onClick={() => setTab("publications")}>
          Publications ({publications.length})
        </button>
        <button type="button" className={`tab-btn${tab === "news" ? " active" : ""}`} onClick={() => setTab("news")}>
          News &amp; Events ({newsEvents.length})
        </button>
        <button type="button" className={`tab-btn${tab === "gallery" ? " active" : ""}`} onClick={() => setTab("gallery")}>
          Photo Gallery ({albums.length})
        </button>
        {["admin", "hr"].includes(userRole) && (
          <button type="button" className={`tab-btn${tab === "positions" ? " active" : ""}`} onClick={() => setTab("positions")}>
            Positions ({positions.length})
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

      {/* TEAM & ADVISORS TAB (WITH IMAGE UPLOAD) */}
      {tab === "members" && ["admin", "hr"].includes(userRole) && (
        <>
          <form onSubmit={submitMember} className="card card--accent-top" style={{ display: "grid", gap: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
              <h3 style={{ margin: 0 }}>{memberForm.slug ? `Editing Profile: ${memberForm.name}` : "Add Team Member or Advisor"}</h3>
              {memberForm.slug && (
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setMemberForm(EMPTY_MEMBER)}>
                  <X size={14} /> Cancel Edit
                </button>
              )}
            </div>

            <ImageUploader
              label="Member Portrait Photo (Upload or URL)"
              value={memberForm.photo_url}
              onChange={(url) => setMemberForm((prev) => ({ ...prev, photo_url: url }))}
              onNotify={onNotify}
            />

            <div className="grid-3" style={{ gap: "0.85rem" }}>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Full Name *</label>
                <input className="input" required value={memberForm.name} onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })} />
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Role / Title *</label>
                <input className="input" required value={memberForm.role_title} onChange={(e) => setMemberForm({ ...memberForm, role_title: e.target.value })} placeholder="BSc Student, IUBAT" />
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Membership Tier</label>
                <select className="select" value={memberForm.membership_tier} onChange={(e) => setMemberForm({ ...memberForm, membership_tier: e.target.value })}>
                  <option value="Fellow Member">Fellow Member</option>
                  <option value="Senior Member">Senior Member</option>
                  <option value="General Member">General Member</option>
                  <option value="Associate Member">Associate Member</option>
                  <option value="Training Member">Training Member</option>
                </select>
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Directory Group</label>
                <select className="select" value={memberForm.group_name} onChange={(e) => setMemberForm({ ...memberForm, group_name: e.target.value })}>
                  <option value="Fellow Members">Fellow Members</option>
                  <option value="General Members">General Members</option>
                  <option value="Advisors">Advisors</option>
                  <option value="Principal Investigator">Principal Investigator</option>
                  <option value="Management & Operations">Management &amp; Operations</option>
                  <option value="Investigators & Lab Leads">Investigators &amp; Lab Leads</option>
                  <option value="Research Associates">Research Associates</option>
                  <option value="Research Assistants">Research Assistants</option>
                  <option value="Interns & Research Students">Interns &amp; Research Students</option>
                </select>
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Affiliation</label>
                <input className="input" value={memberForm.affiliation} onChange={(e) => setMemberForm({ ...memberForm, affiliation: e.target.value })} />
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Email</label>
                <input className="input" value={memberForm.email} onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })} />
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>ORCID URL</label>
                <input className="input" value={memberForm.orcid} onChange={(e) => setMemberForm({ ...memberForm, orcid: e.target.value })} />
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Google Scholar URL</label>
                <input className="input" value={memberForm.scholar} onChange={(e) => setMemberForm({ ...memberForm, scholar: e.target.value })} />
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Website / LinkedIn</label>
                <input className="input" value={memberForm.website} onChange={(e) => setMemberForm({ ...memberForm, website: e.target.value })} />
              </div>
            </div>

            <div className="grid-2" style={{ gap: "0.85rem" }}>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Department Slugs (comma-separated)</label>
                <input className="input" value={memberForm.department_slugs} onChange={(e) => setMemberForm({ ...memberForm, department_slugs: e.target.value })} placeholder="artificial-intelligence, computer-vision" />
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Research Interests (comma-separated)</label>
                <input className="input" value={memberForm.interests} onChange={(e) => setMemberForm({ ...memberForm, interests: e.target.value })} placeholder="AI, Computer Vision, NLP" />
              </div>
            </div>

            <div>
              <label className="muted" style={{ fontSize: "0.76rem" }}>Biography</label>
              <textarea className="textarea" rows={3} value={memberForm.bio} onChange={(e) => setMemberForm({ ...memberForm, bio: e.target.value })} />
            </div>

            <div style={{ display: "flex", gap: "1.25rem", flexWrap: "wrap", fontSize: "0.85rem" }}>
              <label style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
                <input type="checkbox" checked={memberForm.is_advisor} onChange={(e) => setMemberForm({ ...memberForm, is_advisor: e.target.checked })} />
                Advisory Panel Member
              </label>
              <label style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
                <input type="checkbox" checked={memberForm.is_ethics_member} onChange={(e) => setMemberForm({ ...memberForm, is_ethics_member: e.target.checked })} />
                Ethics Committee
              </label>
              <label style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
                <input type="checkbox" checked={memberForm.is_hr_member} onChange={(e) => setMemberForm({ ...memberForm, is_hr_member: e.target.checked })} />
                HR Team
              </label>
            </div>

            <button type="submit" className="btn btn--primary btn--sm" style={{ justifySelf: "start" }}>
              <Plus size={14} /> {memberForm.slug ? "Update Member Profile" : "Add Member Profile"}
            </button>
          </form>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Group / Tier</th>
                  <th>Affiliation</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {members.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <div style={{ display: "flex", gap: "0.65rem", alignItems: "center" }}>
                        <img
                          src={m.photo_url || "/assets/img/team/placeholder.svg"}
                          alt={m.name}
                          width="36"
                          height="36"
                          style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }}
                          onError={(e) => { e.currentTarget.src = "/assets/img/team/placeholder.svg"; }}
                        />
                        <div>
                          <strong>{m.name}</strong>
                          <div className="muted" style={{ fontSize: "0.76rem" }}>{m.role_title}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="badge badge--muted">{m.is_advisor ? "Advisory Panel" : m.membership_tier}</span>
                    </td>
                    <td style={{ fontSize: "0.82rem" }}>{m.affiliation}</td>
                    <td>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => editMember(m)} title="Edit / Upload Photo">
                          <Edit3 size={14} /> Edit
                        </button>
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => deleteResource("members", m.id)} title="Delete">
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

      {/* PUBLICATIONS TAB */}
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
            <div className="grid-2" style={{ gap: "0.85rem" }}>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Title *</label>
                <input className="input" required value={pubForm.title} onChange={(e) => setPubForm({ ...pubForm, title: e.target.value })} />
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Venue *</label>
                <input className="input" required value={pubForm.venue} onChange={(e) => setPubForm({ ...pubForm, venue: e.target.value })} />
              </div>
            </div>
            <div className="grid-3" style={{ gap: "0.85rem" }}>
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
                <label className="muted" style={{ fontSize: "0.76rem" }}>Department Slugs</label>
                <input className="input" value={pubForm.department_slugs} onChange={(e) => setPubForm({ ...pubForm, department_slugs: e.target.value })} placeholder="medical-imaging, data-science" />
              </div>
            </div>
            <div>
              <label className="muted" style={{ fontSize: "0.76rem" }}>DOI / External URL</label>
              <input className="input" value={pubForm.doi_url} onChange={(e) => setPubForm({ ...pubForm, doi_url: e.target.value })} placeholder="https://..." />
            </div>
            <div>
              <label className="muted" style={{ fontSize: "0.76rem" }}>Abstract</label>
              <textarea className="textarea" rows={3} value={pubForm.abstract} onChange={(e) => setPubForm({ ...pubForm, abstract: e.target.value })} />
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

      {/* NEWS & EVENTS TAB (WITH IMAGE UPLOAD) */}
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
            style={{ display: "grid", gap: "0.9rem" }}
          >
            <h3 style={{ margin: 0 }}>Publish News or Event</h3>
            <ImageUploader
              label="Cover Photo (Upload or URL)"
              value={newsForm.image_url}
              onChange={(url) => setNewsForm((prev) => ({ ...prev, image_url: url }))}
              onNotify={onNotify}
            />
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

      {/* PHOTO GALLERY TAB (WITH MULTI-PHOTO UPLOAD) */}
      {tab === "gallery" && (
        <>
          <form
            className="card card--accent-top"
            onSubmit={(e) => {
              e.preventDefault();
              saveResource("gallery", albumForm, () =>
                setAlbumForm({ slug: "", title: "", category: "Lab Life", album_date: "2026", description: "", cover_url: "/assets/img/hero.svg", photos: [] })
              );
            }}
            style={{ display: "grid", gap: "0.9rem" }}
          >
            <h3 style={{ margin: 0 }}>Create / Update Photo Album</h3>
            <ImageUploader
              label="Album Cover Photo"
              value={albumForm.cover_url}
              onChange={(url) => setAlbumForm((prev) => ({ ...prev, cover_url: url }))}
              onNotify={onNotify}
            />
            <div className="grid-3" style={{ gap: "0.85rem" }}>
              <input className="input" required placeholder="Album Title *" value={albumForm.title} onChange={(e) => setAlbumForm({ ...albumForm, title: e.target.value })} />
              <input className="input" placeholder="Category (Events / Lab Life)" value={albumForm.category} onChange={(e) => setAlbumForm({ ...albumForm, category: e.target.value })} />
              <input className="input" placeholder="Date (e.g. Feb 2026)" value={albumForm.album_date} onChange={(e) => setAlbumForm({ ...albumForm, album_date: e.target.value })} />
            </div>
            <textarea className="textarea" rows={2} placeholder="Album description" value={albumForm.description} onChange={(e) => setAlbumForm({ ...albumForm, description: e.target.value })} />

            <div style={{ padding: "0.9rem", borderRadius: "0.75rem", background: "var(--surface-2)", display: "grid", gap: "0.75rem" }}>
              <strong style={{ fontSize: "0.88rem" }}>Album Photos ({albumForm.photos.length})</strong>
              <ImageUploader
                label="Add Photo to Album"
                value={newAlbumPhotoUrl}
                onChange={setNewAlbumPhotoUrl}
                onNotify={onNotify}
              />
              <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
                <input
                  className="input"
                  style={{ flex: "1 1 200px" }}
                  placeholder="Photo caption (optional)"
                  value={newAlbumPhotoCaption}
                  onChange={(e) => setNewAlbumPhotoCaption(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => {
                    if (!newAlbumPhotoUrl) return;
                    setAlbumForm((prev) => ({
                      ...prev,
                      photos: [...prev.photos, { url: newAlbumPhotoUrl, caption: newAlbumPhotoCaption }],
                    }));
                    setNewAlbumPhotoUrl("");
                    setNewAlbumPhotoCaption("");
                  }}
                >
                  <Plus size={14} /> Add Photo to List
                </button>
              </div>
              {albumForm.photos.length > 0 && (
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  {albumForm.photos.map((ph, i) => (
                    <span key={i} className="badge badge--muted">
                      Photo #{i + 1} {ph.caption ? `(${ph.caption})` : ""}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <button type="submit" className="btn btn--primary btn--sm" style={{ justifySelf: "start" }}>
              <Plus size={14} /> Save Album
            </button>
          </form>

          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Album</th><th>Category</th><th>Photos</th><th>Action</th></tr></thead>
              <tbody>
                {albums.map((a) => (
                  <tr key={a.id}>
                    <td><strong>{a.title}</strong></td>
                    <td>{a.category} · {a.album_date}</td>
                    <td>{(a.photos || []).length}</td>
                    <td><button type="button" className="btn btn--ghost btn--sm" onClick={() => deleteResource("gallery", a.id)}><Trash2 size={14} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* POSITIONS TAB */}
      {tab === "positions" && ["admin", "hr"].includes(userRole) && (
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

      {/* DEPARTMENTS TAB */}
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

      {/* SITE SETTINGS TAB */}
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

import { useEffect, useState } from "react";
import { Check, Edit3, Plus, Save, Trash2, X } from "lucide-react";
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
  is_executive: false,
  is_academic_fellow: false,
  academic_appointment: "",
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

const EMPTY_PUB = {
  slug: "",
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
};

const EMPTY_NEWS = () => ({
  slug: "",
  kind: "news",
  category: "Announcement",
  title: "",
  summary: "",
  content: "",
  published_date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
  event_location: "",
  image_url: "/assets/img/projects/placeholder.svg",
  is_featured: false,
});

const EMPTY_ALBUM = {
  slug: "",
  title: "",
  category: "Lab Life",
  album_date: "2026",
  description: "",
  cover_url: "/assets/img/hero.svg",
  photos: [],
};

const EMPTY_POSITION = {
  slug: "",
  title: "",
  type: "General membership",
  membership_tier: "General Member",
  location: "Dhaka / Hybrid",
  department_slug: "",
  status: "Open",
  opening_date: "",
  deadline: "",
  work_arrangement: "",
  summary: "",
  responsibilities: "",
  eligibility: "",
  how_to_apply: "",
};

const EMPTY_DEPT = {
  slug: "",
  name: "",
  short_desc: "",
  description: "",
  icon: "brainCircuit",
  lead_name: "",
  lead_title: "",
  tags: "",
  sort_order: 10,
};

export default function CmsManager({
  userRole,
  cmsData,
  onRefresh,
  onNotify,
}) {
  const [tab, setTab] = useState(["admin", "hr"].includes(userRole) ? "members" : "publications");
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
  const [pubForm, setPubForm] = useState(EMPTY_PUB);
  const [newsForm, setNewsForm] = useState(EMPTY_NEWS);
  const [albumForm, setAlbumForm] = useState(EMPTY_ALBUM);
  const [posForm, setPosForm] = useState(EMPTY_POSITION);
  const [deptForm, setDeptForm] = useState(EMPTY_DEPT);

  const [newAlbumPhotoUrl, setNewAlbumPhotoUrl] = useState("");
  const [newAlbumPhotoCaption, setNewAlbumPhotoCaption] = useState("");

  const [siteForm, setSiteForm] = useState({
    name: "",
    fullName: "",
    short: "",
    tagline: "",
    motto: "",
    email: "",
    phone: "",
    addressText: "",
    messengerUrl: "",
    whatsappUrl: "",
    membershipPdfUrl: "",
    mapEmbed: "",
    tickerText: "",
    universitiesText: "",
    heroSlides: [],
    visionText: "",
    policies: [],
    faqs: [],
  });

  useEffect(() => {
    if (!site || !site.name) return;
    setSiteForm({
      name: site.name || "CIKI Lab",
      fullName: site.fullName || "",
      short: site.short || "",
      tagline: site.tagline || "",
      motto: site.motto || "",
      email: site.email || "",
      phone: site.phone || "",
      addressText: Array.isArray(site.address) ? site.address.join("\n") : site.address || "",
      messengerUrl: site.messengerUrl || "",
      whatsappUrl: site.whatsappUrl || "",
      membershipPdfUrl: site.membershipPdfUrl || "",
      mapEmbed: site.mapEmbed || "",
      tickerText: Array.isArray(site.tickerItems) ? site.tickerItems.join(", ") : "",
      universitiesText: Array.isArray(site.advisorUniversities) ? site.advisorUniversities.join("\n") : "",
      heroSlides: Array.isArray(site.heroSlides) ? site.heroSlides : [],
      visionText: site.visionMission?.vision || "",
      policies: Array.isArray(site.policiesSections) ? site.policiesSections : [],
      faqs: Array.isArray(site.recruitmentFaqs) ? site.recruitmentFaqs : [],
    });
  }, [site]);

  const saveResource = async (resource, body, resetFn, label) => {
    try {
      const res = await fetch(`/api/content?resource=${resource}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Save failed.");
      onNotify(true, `${label || resource} saved & published live!`);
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
      onNotify(true, "Entry deleted & live site updated!");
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
      onNotify(true, `Publication marked as ${approval_status} & synced live!`);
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
      is_executive: Boolean(m.is_executive),
      is_academic_fellow: Boolean(m.is_academic_fellow),
      academic_appointment: m.academic_appointment || "",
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
        is_executive: memberForm.is_executive,
        is_academic_fellow: memberForm.is_academic_fellow,
        academic_appointment: memberForm.academic_appointment,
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
      () => setMemberForm(EMPTY_MEMBER),
      memberForm.name || "Member profile"
    );
  };

  const saveFullSiteSettings = async (e) => {
    e.preventDefault();
    const digits = siteForm.phone.replace(/[^0-9+]/g, "");
    const payload = {
      name: siteForm.name,
      fullName: siteForm.fullName,
      short: siteForm.short,
      tagline: siteForm.tagline,
      motto: siteForm.motto,
      email: siteForm.email,
      phone: siteForm.phone,
      phoneHref: digits,
      address: siteForm.addressText.split("\n").map((s) => s.trim()).filter(Boolean),
      messengerUrl: siteForm.messengerUrl,
      whatsappUrl: siteForm.whatsappUrl,
      membershipPdfUrl: siteForm.membershipPdfUrl,
      mapEmbed: siteForm.mapEmbed,
      tickerItems: siteForm.tickerText.split(",").map((s) => s.trim()).filter(Boolean),
      advisorUniversities: siteForm.universitiesText.split("\n").map((s) => s.trim()).filter(Boolean),
      heroSlides: siteForm.heroSlides,
      visionMission: {
        ...(site.visionMission || {}),
        vision: siteForm.visionText,
      },
      policiesSections: siteForm.policies,
      recruitmentFaqs: siteForm.faqs,
    };
    await saveResource("site", payload, null, "Site Settings");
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

      {/* TEAM & ADVISORS TAB */}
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
                  <option value="CIKI Fellow">CIKI Fellow</option>
                  <option value="Senior Researcher">Senior Researcher</option>
                  <option value="Researcher">Researcher</option>
                  <option value="Associate Researcher">Associate Researcher</option>
                  <option value="Research Trainee">Research Trainee</option>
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
                Advisory Board Member
              </label>
              <label style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
                <input type="checkbox" checked={memberForm.is_executive} onChange={(e) => setMemberForm({ ...memberForm, is_executive: e.target.checked })} />
                Executive Member
              </label>
              <label style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
                <input type="checkbox" checked={memberForm.is_academic_fellow} onChange={(e) => setMemberForm({ ...memberForm, is_academic_fellow: e.target.checked })} />
                Academic Member (Fellow, CIKI Lab)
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

            {memberForm.is_academic_fellow && (
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>University Appointment (for Fellow, CIKI Lab)</label>
                <input className="input" value={memberForm.academic_appointment} onChange={(e) => setMemberForm({ ...memberForm, academic_appointment: e.target.value })} placeholder="e.g. Associate Professor of Computer Science" />
              </div>
            )}

            <button type="submit" className="btn btn--primary btn--sm" style={{ justifySelf: "start" }}>
              <Save size={14} /> {memberForm.slug ? "Save Changes Live" : "Add Member Live"}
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
                    <td><span className="badge badge--muted">{m.is_advisor ? "Advisory Panel" : m.membership_tier}</span></td>
                    <td style={{ fontSize: "0.82rem" }}>{m.affiliation}</td>
                    <td>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => editMember(m)}><Edit3 size={14} /> Edit</button>
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => deleteResource("members", m.id)}><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* PUBLICATIONS TAB (ADD + EDIT + APPROVE + DELETE) */}
      {tab === "publications" && (
        <>
          <form
            className="card card--accent-top"
            onSubmit={(e) => {
              e.preventDefault();
              saveResource("publications", pubForm, () => setPubForm(EMPTY_PUB), "Publication");
            }}
            style={{ display: "grid", gap: "0.9rem" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
              <h3 style={{ margin: 0 }}>{pubForm.slug ? `Editing Output: ${pubForm.title}` : "Publish / Add Research Output"}</h3>
              {pubForm.slug && (
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setPubForm(EMPTY_PUB)}>
                  <X size={14} /> Cancel Edit
                </button>
              )}
            </div>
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
                  <option value="Granted">Granted</option>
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
              <Save size={14} /> {pubForm.slug ? "Update Publication Live" : "Save Publication Live"}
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
                      <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => {
                            setPubForm({
                              slug: p.slug,
                              title: p.title || "",
                              pub_type: p.pub_type || "JOURNAL",
                              status: p.status || "Published online",
                              year: p.year || 2026,
                              venue: p.venue || "",
                              authors: Array.isArray(p.authors) ? p.authors.join(", ") : "",
                              department_slugs: Array.isArray(p.department_slugs) ? p.department_slugs.join(", ") : "",
                              citations: p.citations || 0,
                              doi_url: p.doi_url || "",
                              abstract: p.abstract || "",
                            });
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                        >
                          <Edit3 size={14} /> Edit
                        </button>
                        {p.approval_status !== "approved" && (
                          <button type="button" className="btn btn--primary btn--sm" onClick={() => approvePub(p.id, "approved")}>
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

      {/* NEWS & EVENTS TAB (ADD + EDIT + IMAGE UPLOAD) */}
      {tab === "news" && (
        <>
          <form
            className="card card--accent-top"
            onSubmit={(e) => {
              e.preventDefault();
              saveResource("news_events", newsForm, () => setNewsForm(EMPTY_NEWS()), "News / Event");
            }}
            style={{ display: "grid", gap: "0.9rem" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
              <h3 style={{ margin: 0 }}>{newsForm.slug ? `Editing: ${newsForm.title}` : "Publish News or Event"}</h3>
              {newsForm.slug && (
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setNewsForm(EMPTY_NEWS())}>
                  <X size={14} /> Cancel Edit
                </button>
              )}
            </div>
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
            <input className="input" placeholder="Event location (if event)" value={newsForm.event_location} onChange={(e) => setNewsForm({ ...newsForm, event_location: e.target.value })} />
            <input className="input" placeholder="Short summary" value={newsForm.summary} onChange={(e) => setNewsForm({ ...newsForm, summary: e.target.value })} />
            <textarea className="textarea" rows={3} placeholder="Full story / event details" value={newsForm.content} onChange={(e) => setNewsForm({ ...newsForm, content: e.target.value })} />
            <button type="submit" className="btn btn--primary btn--sm" style={{ justifySelf: "start" }}>
              <Save size={14} /> {newsForm.slug ? "Update Live" : "Publish Live"}
            </button>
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
                    <td>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => {
                            setNewsForm({
                              slug: n.slug,
                              kind: n.kind || "news",
                              category: n.category || "Announcement",
                              title: n.title || "",
                              summary: n.summary || "",
                              content: n.content || "",
                              published_date: n.published_date || "",
                              event_location: n.event_location || "",
                              image_url: n.image_url || "/assets/img/projects/placeholder.svg",
                              is_featured: Boolean(n.is_featured),
                            });
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                        >
                          <Edit3 size={14} /> Edit
                        </button>
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => deleteResource("news_events", n.id)}><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* PHOTO GALLERY TAB (ADD + EDIT + MULTI-PHOTO UPLOAD) */}
      {tab === "gallery" && (
        <>
          <form
            className="card card--accent-top"
            onSubmit={(e) => {
              e.preventDefault();
              saveResource("gallery", albumForm, () => setAlbumForm(EMPTY_ALBUM), "Gallery Album");
            }}
            style={{ display: "grid", gap: "0.9rem" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
              <h3 style={{ margin: 0 }}>{albumForm.slug ? `Editing Album: ${albumForm.title}` : "Create / Update Photo Album"}</h3>
              {albumForm.slug && (
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setAlbumForm(EMPTY_ALBUM)}>
                  <X size={14} /> Cancel Edit
                </button>
              )}
            </div>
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
              <ImageUploader label="Add Photo to Album" value={newAlbumPhotoUrl} onChange={setNewAlbumPhotoUrl} onNotify={onNotify} />
              <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
                <input className="input" style={{ flex: "1 1 200px" }} placeholder="Photo caption (optional)" value={newAlbumPhotoCaption} onChange={(e) => setNewAlbumPhotoCaption(e.target.value)} />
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
                  <Plus size={14} /> Add Photo to Album
                </button>
              </div>
              {albumForm.photos.length > 0 && (
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  {albumForm.photos.map((ph, i) => (
                    <span key={i} className="badge badge--muted" style={{ gap: 6 }}>
                      Photo #{i + 1} {ph.caption ? `(${ph.caption})` : ""}
                      <button
                        type="button"
                        onClick={() => setAlbumForm((prev) => ({ ...prev, photos: prev.photos.filter((_, idx) => idx !== i) }))}
                        style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: 0 }}
                        aria-label="Remove photo"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <button type="submit" className="btn btn--primary btn--sm" style={{ justifySelf: "start" }}>
              <Save size={14} /> Save Album Live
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
                    <td>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => {
                            setAlbumForm({
                              slug: a.slug,
                              title: a.title || "",
                              category: a.category || "Lab Life",
                              album_date: a.album_date || "",
                              description: a.description || "",
                              cover_url: a.cover_url || "/assets/img/hero.svg",
                              photos: Array.isArray(a.photos) ? a.photos : [],
                            });
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                        >
                          <Edit3 size={14} /> Edit
                        </button>
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => deleteResource("gallery", a.id)}><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* POSITIONS TAB (ADD + EDIT) */}
      {tab === "positions" && ["admin", "hr"].includes(userRole) && (
        <>
          <form
            className="card card--accent-top"
            onSubmit={(e) => {
              e.preventDefault();
              saveResource(
                "positions",
                {
                  ...posForm,
                  responsibilities: posForm.responsibilities.split("\n").map((s) => s.trim()).filter(Boolean),
                  eligibility: posForm.eligibility.split("\n").map((s) => s.trim()).filter(Boolean),
                },
                () => setPosForm(EMPTY_POSITION),
                "Open Position"
              );
            }}
            style={{ display: "grid", gap: "0.85rem" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
              <h3 style={{ margin: 0 }}>{posForm.slug ? `Editing Position: ${posForm.title}` : "Create Recruitment Track / Open Position"}</h3>
              {posForm.slug && (
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setPosForm(EMPTY_POSITION)}>
                  <X size={14} /> Cancel Edit
                </button>
              )}
            </div>
            <div className="grid-3" style={{ gap: "0.85rem" }}>
              <input className="input" required placeholder="Position title *" value={posForm.title} onChange={(e) => setPosForm({ ...posForm, title: e.target.value })} />
              <input className="input" placeholder="Type (e.g. General membership)" value={posForm.type} onChange={(e) => setPosForm({ ...posForm, type: e.target.value })} />
              <select className="select" value={posForm.status} onChange={(e) => setPosForm({ ...posForm, status: e.target.value })}>
                <option value="Open">Open</option>
                <option value="Coming Soon">Coming Soon</option>
                <option value="Closed">Closed</option>
              </select>
              <input className="input" placeholder="Membership tier" value={posForm.membership_tier} onChange={(e) => setPosForm({ ...posForm, membership_tier: e.target.value })} />
              <input className="input" placeholder="Location" value={posForm.location} onChange={(e) => setPosForm({ ...posForm, location: e.target.value })} />
              <input className="input" placeholder="Work arrangement (e.g. Hybrid / Flexible)" value={posForm.work_arrangement} onChange={(e) => setPosForm({ ...posForm, work_arrangement: e.target.value })} />
              <input className="input" placeholder="Deadline (e.g. Rolling / 30 Jun 2026)" value={posForm.deadline} onChange={(e) => setPosForm({ ...posForm, deadline: e.target.value })} />
              <input className="input" placeholder="Confirmed opening date (if Coming Soon)" value={posForm.opening_date} onChange={(e) => setPosForm({ ...posForm, opening_date: e.target.value })} />
            </div>
            <textarea className="textarea" rows={2} placeholder="Role summary" value={posForm.summary} onChange={(e) => setPosForm({ ...posForm, summary: e.target.value })} />
            <div className="grid-2" style={{ gap: "0.85rem" }}>
              <textarea className="textarea" rows={3} placeholder="Responsibilities (one per line)" value={posForm.responsibilities} onChange={(e) => setPosForm({ ...posForm, responsibilities: e.target.value })} />
              <textarea className="textarea" rows={3} placeholder="Eligibility criteria (one per line)" value={posForm.eligibility} onChange={(e) => setPosForm({ ...posForm, eligibility: e.target.value })} />
            </div>
            <button type="submit" className="btn btn--primary btn--sm" style={{ justifySelf: "start" }}><Save size={14} /> Save Position Live</button>
          </form>

          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Title</th><th>Type</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {positions.map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.title}</strong></td>
                    <td>{p.type}</td>
                    <td><span className={`badge ${p.status === "Open" ? "badge--emerald" : "badge--muted"}`}>{p.status}</span></td>
                    <td>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => {
                            setPosForm({
                              slug: p.slug,
                              title: p.title || "",
                              type: p.type || "",
                              membership_tier: p.membership_tier || "",
                              location: p.location || "",
                              department_slug: p.department_slug || "",
                              status: p.status || "Open",
                              opening_date: p.opening_date || "",
                              deadline: p.deadline || "",
                              work_arrangement: p.work_arrangement || "",
                              summary: p.summary || "",
                              responsibilities: Array.isArray(p.responsibilities) ? p.responsibilities.join("\n") : "",
                              eligibility: Array.isArray(p.eligibility) ? p.eligibility.join("\n") : "",
                              how_to_apply: p.how_to_apply || "",
                            });
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                        >
                          <Edit3 size={14} /> Edit
                        </button>
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => deleteResource("positions", p.id)}><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* DEPARTMENTS TAB (ADD + EDIT + DELETE) */}
      {tab === "departments" && userRole === "admin" && (
        <>
          <form
            className="card card--accent-top"
            onSubmit={(e) => {
              e.preventDefault();
              saveResource("departments", deptForm, () => setDeptForm(EMPTY_DEPT), "Department");
            }}
            style={{ display: "grid", gap: "0.85rem" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
              <h3 style={{ margin: 0 }}>{deptForm.slug ? `Editing Department: ${deptForm.name}` : "Add / Update Research Department"}</h3>
              {deptForm.slug && (
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setDeptForm(EMPTY_DEPT)}>
                  <X size={14} /> Cancel Edit
                </button>
              )}
            </div>
            <div className="grid-2" style={{ gap: "0.85rem" }}>
              <input className="input" required placeholder="Department Name *" value={deptForm.name} onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })} />
              <input className="input" placeholder="Lead Name" value={deptForm.lead_name} onChange={(e) => setDeptForm({ ...deptForm, lead_name: e.target.value })} />
            </div>
            <input className="input" placeholder="Short description" value={deptForm.short_desc} onChange={(e) => setDeptForm({ ...deptForm, short_desc: e.target.value })} />
            <textarea className="textarea" rows={2} placeholder="Full description" value={deptForm.description} onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })} />
            <input className="input" placeholder="Tags (comma-separated)" value={deptForm.tags} onChange={(e) => setDeptForm({ ...deptForm, tags: e.target.value })} />
            <button type="submit" className="btn btn--primary btn--sm" style={{ justifySelf: "start" }}><Save size={14} /> Save Department Live</button>
          </form>

          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Department</th><th>Lead</th><th>Members</th><th>Actions</th></tr></thead>
              <tbody>
                {departments.map((d) => (
                  <tr key={d.id}>
                    <td><strong>{d.name}</strong><div className="muted" style={{ fontSize: "0.78rem" }}>{d.slug}</div></td>
                    <td>{d.lead_name}</td>
                    <td>{members.filter((m) => (m.department_slugs || []).includes(d.slug)).length}</td>
                    <td>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => {
                            setDeptForm({
                              slug: d.slug,
                              name: d.name || "",
                              short_desc: d.short_desc || "",
                              description: d.description || "",
                              icon: d.icon || "brainCircuit",
                              lead_name: d.lead_name || "",
                              lead_title: d.lead_title || "",
                              tags: Array.isArray(d.tags) ? d.tags.join(", ") : "",
                              sort_order: d.sort_order ?? 10,
                            });
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                        >
                          <Edit3 size={14} /> Edit
                        </button>
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => deleteResource("departments", d.id)}><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* COMPLETE SITE SETTINGS TAB (INSTANT LIVE CONTROL OVER ALL TEXTS, HERO SLIDES, CONTACT & POLICIES) */}
      {tab === "site" && userRole === "admin" && (
        <form onSubmit={saveFullSiteSettings} style={{ display: "grid", gap: "1.25rem" }}>
          <div className="card card--accent-top" style={{ display: "grid", gap: "0.9rem" }}>
            <h3 style={{ margin: 0 }}>1. Brand, Contact &amp; Footer Info</h3>
            <div className="grid-3" style={{ gap: "0.85rem" }}>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Brand Name</label>
                <input className="input" value={siteForm.name} onChange={(e) => setSiteForm({ ...siteForm, name: e.target.value })} />
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Subtitle</label>
                <input className="input" value={siteForm.short} onChange={(e) => setSiteForm({ ...siteForm, short: e.target.value })} />
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Email</label>
                <input className="input" value={siteForm.email} onChange={(e) => setSiteForm({ ...siteForm, email: e.target.value })} />
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Phone</label>
                <input className="input" value={siteForm.phone} onChange={(e) => setSiteForm({ ...siteForm, phone: e.target.value })} />
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Messenger / Facebook URL</label>
                <input className="input" value={siteForm.messengerUrl} onChange={(e) => setSiteForm({ ...siteForm, messengerUrl: e.target.value })} />
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>WhatsApp URL</label>
                <input className="input" value={siteForm.whatsappUrl} onChange={(e) => setSiteForm({ ...siteForm, whatsappUrl: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="muted" style={{ fontSize: "0.76rem" }}>Membership Structure PDF URL</label>
              <input className="input" placeholder="/brand/ciki-membership-structure.pdf or https://..." value={siteForm.membershipPdfUrl} onChange={(e) => setSiteForm({ ...siteForm, membershipPdfUrl: e.target.value })} />
            </div>
            <div>
              <label className="muted" style={{ fontSize: "0.76rem" }}>Full Site Title</label>
              <input className="input" value={siteForm.fullName} onChange={(e) => setSiteForm({ ...siteForm, fullName: e.target.value })} />
            </div>
            <div className="grid-2" style={{ gap: "0.85rem" }}>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Tagline</label>
                <input className="input" value={siteForm.tagline} onChange={(e) => setSiteForm({ ...siteForm, tagline: e.target.value })} />
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Motto</label>
                <input className="input" value={siteForm.motto} onChange={(e) => setSiteForm({ ...siteForm, motto: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="muted" style={{ fontSize: "0.76rem" }}>Address (one line per row)</label>
              <textarea className="textarea" rows={2} value={siteForm.addressText} onChange={(e) => setSiteForm({ ...siteForm, addressText: e.target.value })} />
            </div>
          </div>

          <div className="card card--accent-top" style={{ display: "grid", gap: "1rem" }}>
            <h3 style={{ margin: 0 }}>2. Homepage Hero Carousel &amp; Marquee Ticker</h3>
            {siteForm.heroSlides.map((slide, idx) => (
              <div key={idx} style={{ padding: "1rem", borderRadius: "0.85rem", background: "var(--surface-2)", display: "grid", gap: "0.75rem" }}>
                <strong>Hero Slide #{idx + 1}</strong>
                <div className="grid-2" style={{ gap: "0.75rem" }}>
                  <input
                    className="input"
                    placeholder="Eyebrow badge"
                    value={slide.eyebrow || ""}
                    onChange={(e) => {
                      const next = [...siteForm.heroSlides];
                      next[idx] = { ...slide, eyebrow: e.target.value };
                      setSiteForm({ ...siteForm, heroSlides: next });
                    }}
                  />
                  <input
                    className="input"
                    placeholder="Headline"
                    value={slide.headline || ""}
                    onChange={(e) => {
                      const next = [...siteForm.heroSlides];
                      next[idx] = { ...slide, headline: e.target.value };
                      setSiteForm({ ...siteForm, heroSlides: next });
                    }}
                  />
                </div>
                <input
                  className="input"
                  placeholder="Subtitle"
                  value={slide.sub || ""}
                  onChange={(e) => {
                    const next = [...siteForm.heroSlides];
                    next[idx] = { ...slide, sub: e.target.value };
                    setSiteForm({ ...siteForm, heroSlides: next });
                  }}
                />
                <ImageUploader
                  label={`Slide #${idx + 1} Background Photo`}
                  value={slide.image || ""}
                  onChange={(url) => {
                    const next = [...siteForm.heroSlides];
                    next[idx] = { ...slide, image: url };
                    setSiteForm({ ...siteForm, heroSlides: next });
                  }}
                  onNotify={onNotify}
                />
              </div>
            ))}
            <div>
              <label className="muted" style={{ fontSize: "0.76rem" }}>Hero Marquee Topics (comma-separated)</label>
              <input className="input" value={siteForm.tickerText} onChange={(e) => setSiteForm({ ...siteForm, tickerText: e.target.value })} />
            </div>
            <div>
              <label className="muted" style={{ fontSize: "0.76rem" }}>Advisor &amp; Collaborator Universities (one per line)</label>
              <textarea className="textarea" rows={3} value={siteForm.universitiesText} onChange={(e) => setSiteForm({ ...siteForm, universitiesText: e.target.value })} />
            </div>
          </div>

          <div className="card card--accent-top" style={{ display: "grid", gap: "0.9rem" }}>
            <h3 style={{ margin: 0 }}>3. Vision Statement &amp; Lab Policies</h3>
            <div>
              <label className="muted" style={{ fontSize: "0.76rem" }}>Lab Vision (/about/vision-mission)</label>
              <textarea className="textarea" rows={2} value={siteForm.visionText} onChange={(e) => setSiteForm({ ...siteForm, visionText: e.target.value })} />
            </div>
            {siteForm.policies.map((pol, idx) => (
              <div key={idx} style={{ display: "grid", gap: "0.45rem" }}>
                <input
                  className="input"
                  value={pol.title}
                  onChange={(e) => {
                    const next = [...siteForm.policies];
                    next[idx] = { ...pol, title: e.target.value };
                    setSiteForm({ ...siteForm, policies: next });
                  }}
                />
                <textarea
                  className="textarea"
                  rows={2}
                  value={pol.body}
                  onChange={(e) => {
                    const next = [...siteForm.policies];
                    next[idx] = { ...pol, body: e.target.value };
                    setSiteForm({ ...siteForm, policies: next });
                  }}
                />
              </div>
            ))}
          </div>

          <button type="submit" className="btn btn--primary" style={{ justifySelf: "start" }}>
            <Save size={16} /> Save &amp; Publish All Site Settings Live
          </button>
        </form>
      )}
    </div>
  );
}

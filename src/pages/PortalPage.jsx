import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  CheckSquare,
  ClipboardList,
  ExternalLink,
  FilePlus2,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Moon,
  Shield,
  Sun,
  UserCog,
  Users,
} from "lucide-react";
import usePageMeta from "../hooks/usePageMeta";
import { useData } from "../context/DataContext";
import { useTheme } from "../hooks/useTheme";
import AccountsManager from "../components/portal/AccountsManager";
import CmsManager from "../components/portal/CmsManager";
import SubmissionsManager from "../components/portal/SubmissionsManager";
import WorkspaceTasksPanel from "../components/portal/WorkspaceTasksPanel";
import ProfileSecurityPanel from "../components/portal/ProfileSecurityPanel";

const ROLE_CONFIG = {
  admin: {
    title: "Executive Admin Command Center",
    badgeClass: "badge",
    desc: "Full governance: provision member accounts & roles, approve publications, manage all website CMS records, and review applications.",
    tabs: [
      { id: "overview", label: "Command Overview", icon: LayoutDashboard },
      { id: "accounts", label: "Member Accounts & Roles", icon: Users },
      { id: "submissions", label: "Applications & Inquiries", icon: ClipboardList },
      { id: "cms", label: "Website CMS & Approvals", icon: FolderKanban },
      { id: "workspace", label: "Tasks, Logs & Notices", icon: CheckSquare },
      { id: "profile", label: "Profile & Security", icon: UserCog },
    ],
  },
  hr: {
    title: "HR & Operations Desk",
    badgeClass: "badge badge--emerald",
    desc: "Recruitment pipeline, open positions, contact inbox, wing coordination, and member onboarding reviews.",
    tabs: [
      { id: "overview", label: "HR Overview", icon: LayoutDashboard },
      { id: "submissions", label: "Recruitment & Contacts", icon: ClipboardList },
      { id: "cms", label: "Positions & News CMS", icon: FolderKanban },
      { id: "workspace", label: "Tasks, Logs & Notices", icon: CheckSquare },
      { id: "profile", label: "Profile & Security", icon: UserCog },
    ],
  },
  lead: {
    title: "Department & Lab Lead Console",
    badgeClass: "badge",
    desc: "Manage department tasks, review member weekly/training logs, approve lab outputs, and recommend department applicants.",
    tabs: [
      { id: "overview", label: "Lab Lead Overview", icon: LayoutDashboard },
      { id: "workspace", label: "Department Tasks & Logs", icon: CheckSquare },
      { id: "cms", label: "Department Publications", icon: BookOpen },
      { id: "submissions", label: "Department Applicants", icon: ClipboardList },
      { id: "profile", label: "Profile & Security", icon: UserCog },
    ],
  },
  researcher: {
    title: "Researcher Workspace",
    badgeClass: "badge badge--emerald",
    desc: "Submit publications for Lead/Admin review, manage research tasks, log weekly milestones, and update your public profile.",
    tabs: [
      { id: "overview", label: "Researcher Desk", icon: LayoutDashboard },
      { id: "workspace", label: "Tasks & Weekly Logs", icon: CheckSquare },
      { id: "submit_pub", label: "Submit Publication", icon: FilePlus2 },
      { id: "profile", label: "My Profile & Security", icon: UserCog },
    ],
  },
  intern: {
    title: "Trainee & Onboarding Space",
    badgeClass: "badge badge--muted",
    desc: "Follow your structured onboarding milestones, complete assigned starter tasks, submit training logs, and study lab ethics policies.",
    tabs: [
      { id: "overview", label: "Trainee Onboarding", icon: LayoutDashboard },
      { id: "workspace", label: "Starter Tasks & Logs", icon: CheckSquare },
      { id: "policies", label: "Lab Policies & Guides", icon: BookOpen },
      { id: "profile", label: "Basic Profile & Security", icon: UserCog },
    ],
  },
};

export default function PortalPage() {
  const { user, authLoading, logout, site, departments, refreshPublic } = useData();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();

  const cfg = ROLE_CONFIG[user?.role] || ROLE_CONFIG.researcher;
  usePageMeta(cfg.title, "CIKI Lab Role-Based Workspace");

  const [activeTab, setActiveTab] = useState("overview");
  const [notice, setNotice] = useState(null);
  const [portalData, setPortalData] = useState({
    users: [],
    cms: {},
    applications: [],
    contacts: [],
    workspace: { tasks: [], logs: [], announcements: [], myProfile: null, myPublications: [] },
  });
  const [onboardPrefill, setOnboardPrefill] = useState(null);

  // Researcher publication proposal form
  const [propForm, setPropForm] = useState({
    title: "",
    pub_type: "CONFERENCE",
    status: "Under review",
    year: new Date().getFullYear(),
    venue: "",
    authors: "",
    department_slugs: "",
    abstract: "",
  });

  // Intern onboarding checklist persisted locally per user
  const [checklist, setChecklist] = useState(() => {
    try {
      const saved = localStorage.getItem(`cognexa_intern_check_${user?.id || "0"}`);
      return saved ? JSON.parse(saved) : { policy: false, ethics: false, env: false, paper: false };
    } catch {
      return { policy: false, ethics: false, env: false, paper: false };
    }
  });

  const notify = useCallback((ok, msg) => {
    setNotice({ ok, msg });
    setTimeout(() => setNotice(null), 6000);
  }, []);

  const loadPortalData = useCallback(async () => {
    if (!user) return;
    try {
      const fetches = [fetch("/api/workspace", { credentials: "include" })];
      if (["admin", "hr", "lead"].includes(user.role)) {
        fetches.push(fetch("/api/users", { credentials: "include" }));
        fetches.push(fetch("/api/submissions", { credentials: "include" }));
        fetches.push(fetch("/api/content?resource=overview", { credentials: "include" }));
      }

      const [wsRes, uRes, subRes, cmsRes] = await Promise.all(fetches);
      const ws = wsRes?.ok ? await wsRes.json() : {};
      const u = uRes?.ok ? await uRes.json() : { users: [] };
      const sub = subRes?.ok ? await subRes.json() : { applications: [], contacts: [] };
      const cms = cmsRes?.ok ? await cmsRes.json() : {};

      setPortalData({
        workspace: ws,
        users: u.users || [],
        applications: sub.applications || [],
        contacts: sub.contacts || [],
        cms,
      });
    } catch (err) {
      console.error("Failed loading portal data:", err);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/login", { replace: true });
    }
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (user) loadPortalData();
  }, [user, loadPortalData]);

  if (authLoading || !user) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <p className="muted">Loading CIKI Lab Workspace...</p>
      </div>
    );
  }

  const refreshAll = async () => {
    await Promise.all([loadPortalData(), refreshPublic()]);
  };

  const handleOnboardApplicant = (app) => {
    setOnboardPrefill({
      application_id: app.id,
      full_name: app.full_name,
      email: app.email,
      university: app.university,
      position_title: app.position_title,
      department_slug: (app.department_slugs || [])[0] || "",
      wing_name: app.preferred_team || "",
    });
    setActiveTab("accounts");
  };

  const submitProposal = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/content?resource=publications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          ...propForm,
          authors: propForm.authors || user.full_name,
          department_slugs: propForm.department_slugs || user.department_slug,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to submit publication.");
      notify(true, "Publication submitted with status 'Pending Review'. A Lab Lead or Admin will review and publish it.");
      setPropForm({ ...propForm, title: "", venue: "", abstract: "" });
      await refreshAll();
    } catch (err) {
      notify(false, err.message);
    }
  };

  const toggleCheck = (key) => {
    const next = { ...checklist, [key]: !checklist[key] };
    setChecklist(next);
    localStorage.setItem(`cognexa_intern_check_${user.id}`, JSON.stringify(next));
  };

  const { workspace, users, applications, contacts, cms } = portalData;
  const wsTasks = workspace.tasks || [];
  const wsLogs = workspace.logs || [];
  const wsAnnouncements = workspace.announcements || [];
  const myPubs = workspace.myPublications || [];
  const pendingPubs = (cms.publications || []).filter((p) => p.approval_status === "pending");

  return (
    <div className="portal-shell">
      {/* Sidebar */}
      <aside className="portal-sidebar">
        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", paddingBottom: "0.9rem", borderBottom: "1px solid var(--border)" }}>
          <img src="/brand/ciki-monogram.png" alt="CIKI Lab" width="34" height="34" style={{ borderRadius: "0.45rem" }} />
          <div>
            <strong style={{ display: "block", fontSize: "1rem" }}>{site.name || "CIKI Lab"} Portal</strong>
            <span className={cfg.badgeClass} style={{ fontSize: "0.66rem", padding: "0.14rem 0.5rem" }}>
              {user.roleMeta?.shortLabel || user.role}
            </span>
          </div>
        </div>

        <div style={{ padding: "0.7rem 0.8rem", borderRadius: "0.75rem", background: "var(--surface)", border: "1px solid var(--border)" }}>
          <strong style={{ display: "block", fontSize: "0.9rem" }}>{user.full_name}</strong>
          <small className="muted mono" style={{ display: "block", fontSize: "0.72rem" }}>{user.email}</small>
          <small className="muted" style={{ display: "block", fontSize: "0.74rem", marginTop: 4 }}>
            {user.membership_tier} {user.department_slug ? `· ${user.department_slug}` : ""}
          </small>
        </div>

        <nav className="portal-nav">
          {cfg.tabs.map((t) => {
            const IconCmp = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                className={`portal-nav-btn${activeTab === t.id ? " active" : ""}`}
                onClick={() => setActiveTab(t.id)}
              >
                <IconCmp size={17} /> {t.label}
              </button>
            );
          })}
        </nav>

        <div style={{ display: "grid", gap: "0.45rem", paddingTop: "0.85rem", borderTop: "1px solid var(--border)" }}>
          <Link to="/" className="portal-nav-btn">
            <ExternalLink size={16} /> Public Website
          </Link>
          <button type="button" className="portal-nav-btn" onClick={toggle}>
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />} {theme === "dark" ? "Light Mode" : "Dark Mode"}
          </button>
          <button
            type="button"
            className="portal-nav-btn"
            style={{ color: "#fb7185" }}
            onClick={async () => {
              await logout();
              navigate("/login");
            }}
          >
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Role-Specific Main View */}
      <main className="portal-main">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem", paddingBottom: "1rem", borderBottom: "1px solid var(--border)" }}>
          <div>
            <span className="eyebrow">
              <Shield size={13} /> Role View: {user.roleMeta?.label || user.role}
            </span>
            <h1 style={{ fontSize: "clamp(1.5rem, 2.5vw, 2.1rem)", marginBottom: "0.3rem" }}>{cfg.title}</h1>
            <p className="muted" style={{ margin: 0, fontSize: "0.9rem" }}>{cfg.desc}</p>
          </div>
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
            <Link to="/" target="_blank" rel="noreferrer noopener" className="btn btn--primary btn--sm">
              Open Live Website <ExternalLink size={14} />
            </Link>
            {user.member_slug && (
              <Link to={`/team/${user.member_slug}`} className="btn btn--ghost btn--sm">
                View Public Profile <ExternalLink size={14} />
              </Link>
            )}
          </div>
        </div>

        {notice && (
          <div
            className={`badge ${notice.ok ? "badge--emerald" : "badge--rose"}`}
            style={{ padding: "0.75rem 1rem", borderRadius: "0.75rem", marginBottom: "1.25rem", fontSize: "0.88rem", display: "flex" }}
          >
            {notice.msg}
          </div>
        )}

        {/* OVERVIEW TAB — Tailored Distinctly Per Role */}
        {activeTab === "overview" && (
          <div style={{ display: "grid", gap: "1.5rem" }}>
            {user.role === "admin" && (
              <div className="grid-4">
                <div className="card card--accent-top"><strong style={{ fontSize: "1.8rem", color: "var(--primary)" }}>{users.length}</strong><div className="muted">Provisioned Accounts</div></div>
                <div className="card card--accent-top"><strong style={{ fontSize: "1.8rem", color: "var(--emerald)" }}>{applications.filter((a) => a.status === "New").length}</strong><div className="muted">New Applicants</div></div>
                <div className="card card--accent-top"><strong style={{ fontSize: "1.8rem", color: "var(--amber)" }}>{pendingPubs.length}</strong><div className="muted">Pending Paper Approvals</div></div>
                <div className="card card--accent-top"><strong style={{ fontSize: "1.8rem", color: "var(--sky)" }}>{contacts.filter((c) => c.status === "Unread").length}</strong><div className="muted">Unread Contacts</div></div>
              </div>
            )}

            {user.role === "hr" && (
              <div className="grid-4">
                <div className="card card--accent-top"><strong style={{ fontSize: "1.8rem", color: "var(--emerald)" }}>{applications.length}</strong><div className="muted">Total Applicants</div></div>
                <div className="card card--accent-top"><strong style={{ fontSize: "1.8rem", color: "var(--amber)" }}>{applications.filter((a) => a.status === "Shortlisted").length}</strong><div className="muted">Shortlisted</div></div>
                <div className="card card--accent-top"><strong style={{ fontSize: "1.8rem", color: "var(--primary)" }}>{(cms.positions || []).filter((p) => p.status === "Open").length}</strong><div className="muted">Open Positions</div></div>
                <div className="card card--accent-top"><strong style={{ fontSize: "1.8rem", color: "var(--sky)" }}>{contacts.filter((c) => c.status === "Unread").length}</strong><div className="muted">Unread Messages</div></div>
              </div>
            )}

            {user.role === "lead" && (
              <div className="grid-4">
                <div className="card card--accent-top"><strong style={{ fontSize: "1.3rem", color: "var(--primary)" }}>{user.department_slug || "All Labs"}</strong><div className="muted">Assigned Department</div></div>
                <div className="card card--accent-top"><strong style={{ fontSize: "1.8rem", color: "var(--emerald)" }}>{wsTasks.length}</strong><div className="muted">Lab Tasks</div></div>
                <div className="card card--accent-top"><strong style={{ fontSize: "1.8rem", color: "var(--amber)" }}>{wsLogs.filter((l) => l.review_status !== "Reviewed").length}</strong><div className="muted">Logs Awaiting Review</div></div>
                <div className="card card--accent-top"><strong style={{ fontSize: "1.8rem", color: "var(--sky)" }}>{applications.length}</strong><div className="muted">Dept Applicants</div></div>
              </div>
            )}

            {user.role === "researcher" && (
              <div className="grid-3">
                <div className="card card--accent-top"><strong style={{ fontSize: "1.8rem", color: "var(--primary)" }}>{wsTasks.filter((t) => t.status !== "Done").length}</strong><div className="muted">Active Research Tasks</div></div>
                <div className="card card--accent-top"><strong style={{ fontSize: "1.8rem", color: "var(--emerald)" }}>{myPubs.length}</strong><div className="muted">My Authored / Submitted Papers</div></div>
                <div className="card card--accent-top"><strong style={{ fontSize: "1.8rem", color: "var(--sky)" }}>{wsLogs.length}</strong><div className="muted">Weekly Logs Submitted</div></div>
              </div>
            )}

            {user.role === "intern" && (
              <div className="card card--accent-top">
                <span className="eyebrow">Trainee Onboarding Checklist</span>
                <h2 style={{ fontSize: "1.3rem", marginBottom: "0.9rem" }}>Complete Your First 30-Day Milestones</h2>
                <div style={{ display: "grid", gap: "0.65rem" }}>
                  {[
                    { key: "policy", label: "Read CIKI Lab Scientific Integrity & Authorship Policies" },
                    { key: "ethics", label: "Review CREAC Clinical & Data Anonymization Protocol" },
                    { key: "env", label: "Set up Python, PyTorch, and Git reproducibility environment" },
                    { key: "paper", label: "Submit first baseline paper summary in Training Logs" },
                  ].map((item) => (
                    <label key={item.key} style={{ display: "flex", gap: "0.65rem", alignItems: "center", cursor: "pointer" }}>
                      <input type="checkbox" checked={Boolean(checklist[item.key])} onChange={() => toggleCheck(item.key)} />
                      <span style={{ textDecoration: checklist[item.key] ? "line-through" : "none" }}>{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Announcements Preview for Every Role */}
            <div className="card">
              <span className="eyebrow">Latest Lab Notices</span>
              <div style={{ display: "grid", gap: "0.75rem" }}>
                {wsAnnouncements.slice(0, 3).map((a) => (
                  <div key={a.id} style={{ padding: "0.85rem", borderRadius: "0.75rem", background: "var(--surface-2)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem" }}>
                      <strong>{a.title}</strong>
                      <span className="badge badge--muted">{a.audience_role}</span>
                    </div>
                    <p className="muted" style={{ margin: "0.3rem 0 0", fontSize: "0.86rem" }}>{a.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "accounts" && user.role === "admin" && (
          <AccountsManager
            users={users}
            departments={departments}
            wings={site.wingsList || []}
            prefill={onboardPrefill}
            onClearPrefill={() => setOnboardPrefill(null)}
            onRefresh={refreshAll}
            onNotify={notify}
          />
        )}

        {activeTab === "submissions" && ["admin", "hr", "lead"].includes(user.role) && (
          <SubmissionsManager
            userRole={user.role}
            applications={applications}
            contacts={contacts}
            onOnboardApplicant={handleOnboardApplicant}
            onRefresh={refreshAll}
            onNotify={notify}
          />
        )}

        {activeTab === "cms" && ["admin", "hr", "lead"].includes(user.role) && (
          <CmsManager
            userRole={user.role}
            cmsData={cms}
            onRefresh={refreshAll}
            onNotify={notify}
          />
        )}

        {activeTab === "workspace" && (
          <WorkspaceTasksPanel
            user={user}
            tasks={wsTasks}
            logs={wsLogs}
            announcements={wsAnnouncements}
            departments={departments}
            usersList={users}
            onRefresh={refreshAll}
            onNotify={notify}
          />
        )}

        {activeTab === "submit_pub" && user.role === "researcher" && (
          <div style={{ display: "grid", gap: "1.5rem" }}>
            <form onSubmit={submitProposal} className="card card--accent-top" style={{ display: "grid", gap: "0.9rem" }}>
              <div>
                <span className="eyebrow">Peer Review Queue</span>
                <h2 style={{ fontSize: "1.3rem", margin: 0 }}>Submit New Publication / Patent for Approval</h2>
              </div>
              <div className="grid-2" style={{ gap: "0.85rem" }}>
                <input className="input" required placeholder="Paper / Patent Title *" value={propForm.title} onChange={(e) => setPropForm({ ...propForm, title: e.target.value })} />
                <input className="input" required placeholder="Target Venue (Journal / Conference) *" value={propForm.venue} onChange={(e) => setPropForm({ ...propForm, venue: e.target.value })} />
                <select className="select" value={propForm.pub_type} onChange={(e) => setPropForm({ ...propForm, pub_type: e.target.value })}>
                  <option value="CONFERENCE">CONFERENCE</option>
                  <option value="JOURNAL">JOURNAL</option>
                  <option value="BOOK_CHAPTER">BOOK_CHAPTER</option>
                  <option value="PATENT">PATENT</option>
                </select>
                <select className="select" value={propForm.status} onChange={(e) => setPropForm({ ...propForm, status: e.target.value })}>
                  <option value="Under review">Under review</option>
                  <option value="Accepted">Accepted</option>
                  <option value="Published online">Published online</option>
                  <option value="Filed">Filed</option>
                </select>
              </div>
              <textarea className="textarea" rows={3} required placeholder="Abstract *" value={propForm.abstract} onChange={(e) => setPropForm({ ...propForm, abstract: e.target.value })} />
              <button type="submit" className="btn btn--primary btn--sm" style={{ justifySelf: "start" }}>
                Submit for Review
              </button>
            </form>

            <div className="card">
              <h3 style={{ marginBottom: "0.75rem" }}>My Publications &amp; Submissions ({myPubs.length})</h3>
              <div style={{ display: "grid", gap: "0.75rem" }}>
                {myPubs.map((p) => (
                  <div key={p.id} style={{ padding: "0.85rem", borderRadius: "0.75rem", background: "var(--surface-2)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
                    <div>
                      <strong>{p.title}</strong>
                      <div className="muted" style={{ fontSize: "0.8rem" }}>{p.venue} · {p.year}</div>
                    </div>
                    <span className={`badge ${p.approval_status === "approved" ? "badge--emerald" : "badge--amber"}`}>
                      {p.approval_status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "policies" && user.role === "intern" && (
          <div style={{ display: "grid", gap: "1rem" }}>
            {(site.policiesSections || []).map((sec) => (
              <div key={sec.title} className="card card--accent-top">
                <h3 style={{ marginBottom: "0.4rem" }}>{sec.title}</h3>
                <p className="muted" style={{ margin: 0 }}>{sec.body}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === "profile" && (
          <ProfileSecurityPanel
            user={user}
            myProfile={workspace.myProfile}
            onRefresh={refreshAll}
            onNotify={notify}
          />
        )}
      </main>
    </div>
  );
}

import { useState } from "react";
import { UserPlus } from "lucide-react";

const APP_STATUSES = ["New", "Shortlisted", "Interviewing", "Accepted", "Rejected"];
const CONTACT_STATUSES = ["Unread", "Replied", "Archived"];

export default function SubmissionsManager({
  userRole,
  applications,
  contacts,
  onOnboardApplicant,
  onRefresh,
  onNotify,
}) {
  const [subTab, setSubTab] = useState("applications");
  const [notesMap, setNotesMap] = useState({});

  const updateApp = async (app, nextStatus) => {
    try {
      const res = await fetch("/api/submissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          kind: "application",
          id: app.id,
          status: nextStatus || app.status,
          reviewer_notes: notesMap[app.id] !== undefined ? notesMap[app.id] : app.reviewer_notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Update failed.");
      onNotify(true, `Updated ${app.full_name}'s application.`);
      await onRefresh();
    } catch (err) {
      onNotify(false, err.message);
    }
  };

  const updateContact = async (c, nextStatus) => {
    try {
      const res = await fetch("/api/submissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          kind: "contact",
          id: c.id,
          status: nextStatus || c.status,
          admin_notes: c.admin_notes || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Update failed.");
      onNotify(true, "Inquiry status updated.");
      await onRefresh();
    } catch (err) {
      onNotify(false, err.message);
    }
  };

  return (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      <div className="tabs">
        <button type="button" className={`tab-btn${subTab === "applications" ? " active" : ""}`} onClick={() => setSubTab("applications")}>
          Recruitment Applications ({applications.length})
        </button>
        {(userRole === "admin" || userRole === "hr") && (
          <button type="button" className={`tab-btn${subTab === "contacts" ? " active" : ""}`} onClick={() => setSubTab("contacts")}>
            Contact Inquiries ({contacts.length})
          </button>
        )}
      </div>

      {subTab === "applications" && (
        <div style={{ display: "grid", gap: "1rem" }}>
          {applications.length === 0 ? (
            <div className="card"><p className="muted" style={{ margin: 0 }}>No applications in this queue.</p></div>
          ) : (
            applications.map((app) => (
              <div key={app.id} className="card card--accent-top" style={{ display: "grid", gap: "0.75rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "0.75rem" }}>
                  <div>
                    <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap", marginBottom: "0.35rem" }}>
                      <span className={`badge ${app.status === "Accepted" ? "badge--emerald" : app.status === "Rejected" ? "badge--rose" : "badge--amber"}`}>{app.status}</span>
                      <span className="badge badge--muted">{app.position_title || "General Track"}</span>
                    </div>
                    <h3 style={{ margin: 0 }}>{app.full_name}</h3>
                    <small className="muted">{app.email} · {app.university} · {app.education}</small>
                  </div>

                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
                    {userRole !== "lead" && (
                      <select
                        className="select"
                        style={{ width: "auto", padding: "0.38rem 0.65rem", fontSize: "0.82rem" }}
                        value={app.status}
                        onChange={(e) => updateApp(app, e.target.value)}
                      >
                        {APP_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    )}

                    {userRole === "admin" && (
                      <button
                        type="button"
                        className="btn btn--primary btn--sm"
                        onClick={() => onOnboardApplicant(app)}
                      >
                        <UserPlus size={14} /> Onboard as Member
                      </button>
                    )}
                  </div>
                </div>

                <div className="muted" style={{ fontSize: "0.86rem" }}>
                  <strong>Skills:</strong> {app.skills} {app.preferred_team ? `· Preferred Wing: ${app.preferred_team}` : ""}
                </div>
                {app.cover_letter && (
                  <p className="muted" style={{ fontSize: "0.86rem", margin: 0 }}>{app.cover_letter}</p>
                )}

                {app.cv_data && app.cv_name && (
                  <div>
                    <a href={app.cv_data} download={app.cv_name} className="btn btn--ghost btn--sm">
                      Download CV ({app.cv_name})
                    </a>
                  </div>
                )}

                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                  <input
                    className="input"
                    style={{ fontSize: "0.82rem", padding: "0.42rem 0.7rem" }}
                    placeholder="Reviewer / Lead recommendation notes..."
                    value={notesMap[app.id] !== undefined ? notesMap[app.id] : (app.reviewer_notes || "")}
                    onChange={(e) => setNotesMap({ ...notesMap, [app.id]: e.target.value })}
                  />
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => updateApp(app)}>
                    Save Note
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {subTab === "contacts" && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Sender</th>
                <th>Subject &amp; Message</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((c) => (
                <tr key={c.id}>
                  <td>
                    <strong>{c.name}</strong>
                    <div className="muted mono" style={{ fontSize: "0.78rem" }}>{c.email}</div>
                    <small className="muted">{c.organization}</small>
                  </td>
                  <td>
                    <span className="badge badge--muted" style={{ marginBottom: "0.35rem" }}>{c.subject}</span>
                    <div style={{ fontSize: "0.86rem" }}>{c.message}</div>
                  </td>
                  <td>
                    <select
                      className="select"
                      style={{ width: "auto", padding: "0.35rem 0.65rem", fontSize: "0.82rem" }}
                      value={c.status}
                      onChange={(e) => updateContact(c, e.target.value)}
                    >
                      {CONTACT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

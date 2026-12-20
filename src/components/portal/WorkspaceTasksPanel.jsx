import { useState } from "react";
import { CheckCircle2, Plus, Send } from "lucide-react";

export default function WorkspaceTasksPanel({
  user,
  tasks,
  logs,
  announcements,
  departments,
  usersList,
  onRefresh,
  onNotify,
}) {
  const canManage = ["admin", "hr", "lead"].includes(user.role);
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    assigned_to_user_id: "",
    assigned_role: user.role === "lead" ? "researcher" : "researcher",
    department_slug: user.department_slug || departments[0]?.slug || "",
    priority: "Medium",
    due_date: "",
  });

  const [logForm, setLogForm] = useState({
    title: "",
    content: "",
    log_type: user.role === "intern" ? "training_log" : "weekly_update",
  });

  const [annForm, setAnnForm] = useState({
    title: "",
    body: "",
    audience_role: "all",
  });

  const [feedbackMap, setFeedbackMap] = useState({});

  const postWorkspace = async (payload, msg, onDone) => {
    try {
      const res = await fetch("/api/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed.");
      onNotify(true, msg);
      onDone?.();
      await onRefresh();
    } catch (err) {
      onNotify(false, err.message);
    }
  };

  const patchWorkspace = async (payload, msg) => {
    try {
      const res = await fetch("/api/workspace", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Update failed.");
      onNotify(true, msg);
      await onRefresh();
    } catch (err) {
      onNotify(false, err.message);
    }
  };

  return (
    <div style={{ display: "grid", gap: "1.75rem" }}>
      {/* Tasks Section */}
      <div style={{ display: "grid", gap: "1rem" }}>
        <h2 style={{ fontSize: "1.35rem", margin: 0 }}>
          {canManage ? "Assign & Track Lab Tasks" : "My Assigned Tasks"}
        </h2>

        {canManage && (
          <form
            className="card card--accent-top"
            onSubmit={(e) => {
              e.preventDefault();
              postWorkspace(
                { kind: "task", ...taskForm },
                "Task assigned.",
                () => setTaskForm({ ...taskForm, title: "", description: "", due_date: "" })
              );
            }}
            style={{ display: "grid", gap: "0.85rem" }}
          >
            <div className="grid-2" style={{ gap: "0.8rem" }}>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Task Title *</label>
                <input className="input" required value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} placeholder="e.g. Run ablation experiments for Table 3" />
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Priority</label>
                <select className="select" value={taskForm.priority} onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>
            <div className="grid-3" style={{ gap: "0.8rem" }}>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Assign to Member</label>
                <select className="select" value={taskForm.assigned_to_user_id} onChange={(e) => setTaskForm({ ...taskForm, assigned_to_user_id: e.target.value })}>
                  <option value="">— Role-wide in Department —</option>
                  {usersList.map((u) => (
                    <option key={u.id} value={u.id}>{u.full_name} ({u.role})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Target Role</label>
                <select className="select" value={taskForm.assigned_role} onChange={(e) => setTaskForm({ ...taskForm, assigned_role: e.target.value })}>
                  <option value="researcher">Researcher</option>
                  <option value="intern">Intern / Trainee</option>
                  <option value="lead">Lab Lead</option>
                  <option value="hr">HR / Ops</option>
                </select>
              </div>
              <div>
                <label className="muted" style={{ fontSize: "0.76rem" }}>Due Date</label>
                <input className="input" type="date" value={taskForm.due_date} onChange={(e) => setTaskForm({ ...taskForm, due_date: e.target.value })} />
              </div>
            </div>
            <input className="input" placeholder="Description / acceptance criteria" value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} />
            <button type="submit" className="btn btn--primary btn--sm" style={{ justifySelf: "start" }}>
              <Plus size={14} /> Assign Task
            </button>
          </form>
        )}

        <div className="grid-2">
          {tasks.length === 0 ? (
            <div className="card"><p className="muted" style={{ margin: 0 }}>No tasks assigned yet.</p></div>
          ) : (
            tasks.map((t) => (
              <div key={t.id} className="card" style={{ display: "grid", gap: "0.6rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                  <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                    <span className={`badge ${t.priority === "High" ? "badge--rose" : "badge--muted"}`}>{t.priority}</span>
                    <span className="badge">{t.department_slug || "General"}</span>
                  </div>
                  <select
                    className="select"
                    style={{ width: "auto", padding: "0.3rem 0.6rem", fontSize: "0.8rem" }}
                    value={t.status}
                    onChange={(e) => patchWorkspace({ kind: "task", id: t.id, status: e.target.value }, `Task marked ${e.target.value}.`)}
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Done">Done</option>
                  </select>
                </div>
                <strong style={{ fontSize: "1rem" }}>{t.title}</strong>
                {t.description && <p className="muted" style={{ margin: 0, fontSize: "0.85rem" }}>{t.description}</p>}
                <small className="muted mono">
                  Assignee: {t.assigned_name || `All ${t.assigned_role || "members"}`} {t.due_date ? `· Due ${t.due_date}` : ""}
                </small>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Progress / Training Logs */}
      <div style={{ display: "grid", gap: "1rem" }}>
        <h2 style={{ fontSize: "1.35rem", margin: 0 }}>
          {canManage ? "Member Research & Training Logs" : user.role === "intern" ? "My Training Logs" : "My Weekly Research Logs"}
        </h2>

        <form
          className="card"
          onSubmit={(e) => {
            e.preventDefault();
            postWorkspace({ kind: "log", ...logForm }, "Progress log submitted.", () =>
              setLogForm({ ...logForm, title: "", content: "" })
            );
          }}
          style={{ display: "grid", gap: "0.75rem" }}
        >
          <strong>Submit New {user.role === "intern" ? "Training Log" : "Progress Update"}</strong>
          <input className="input" required placeholder="Milestone or week title *" value={logForm.title} onChange={(e) => setLogForm({ ...logForm, title: e.target.value })} />
          <textarea className="textarea" rows={3} required placeholder="Experiments completed, blockers, or reading summary..." value={logForm.content} onChange={(e) => setLogForm({ ...logForm, content: e.target.value })} />
          <button type="submit" className="btn btn--primary btn--sm" style={{ justifySelf: "start" }}>
            <Send size={14} /> Submit Log
          </button>
        </form>

        <div style={{ display: "grid", gap: "0.85rem" }}>
          {logs.map((l) => (
            <div key={l.id} className="card" style={{ display: "grid", gap: "0.55rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
                <div>
                  <strong>{l.title}</strong>
                  <div className="muted" style={{ fontSize: "0.8rem" }}>
                    {l.full_name} ({l.role}) · {l.log_type}
                  </div>
                </div>
                <span className={`badge ${l.review_status === "Reviewed" ? "badge--emerald" : "badge--amber"}`}>
                  {l.review_status}
                </span>
              </div>
              <p className="muted" style={{ margin: 0, fontSize: "0.88rem" }}>{l.content}</p>
              {l.lead_feedback && (
                <div className="badge badge--emerald" style={{ justifySelf: "start", padding: "0.45rem 0.75rem", borderRadius: "0.6rem" }}>
                  <CheckCircle2 size={14} /> Feedback: {l.lead_feedback}
                </div>
              )}
              {canManage && (
                <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.25rem" }}>
                  <input
                    className="input"
                    style={{ fontSize: "0.82rem", padding: "0.38rem 0.7rem" }}
                    placeholder="Add mentor/lead feedback..."
                    value={feedbackMap[l.id] !== undefined ? feedbackMap[l.id] : (l.lead_feedback || "")}
                    onChange={(e) => setFeedbackMap({ ...feedbackMap, [l.id]: e.target.value })}
                  />
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() =>
                      patchWorkspace(
                        {
                          kind: "log",
                          id: l.id,
                          review_status: "Reviewed",
                          lead_feedback: feedbackMap[l.id] !== undefined ? feedbackMap[l.id] : l.lead_feedback,
                        },
                        "Feedback saved."
                      )
                    }
                  >
                    Mark Reviewed
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Announcements */}
      <div style={{ display: "grid", gap: "1rem" }}>
        <h2 style={{ fontSize: "1.35rem", margin: 0 }}>Lab Announcements</h2>
        {canManage && (
          <form
            className="card"
            onSubmit={(e) => {
              e.preventDefault();
              postWorkspace({ kind: "announcement", ...annForm }, "Announcement posted.", () =>
                setAnnForm({ title: "", body: "", audience_role: "all" })
              );
            }}
            style={{ display: "grid", gap: "0.75rem" }}
          >
            <div className="grid-2" style={{ gap: "0.75rem" }}>
              <input className="input" required placeholder="Announcement title *" value={annForm.title} onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })} />
              <select className="select" value={annForm.audience_role} onChange={(e) => setAnnForm({ ...annForm, audience_role: e.target.value })}>
                <option value="all">All Lab Roles</option>
                <option value="lead">Lab Leads Only</option>
                <option value="researcher">Researchers Only</option>
                <option value="intern">Interns / Trainees Only</option>
                <option value="hr">HR &amp; Ops Only</option>
              </select>
            </div>
            <textarea className="textarea" rows={2} required placeholder="Announcement message..." value={annForm.body} onChange={(e) => setAnnForm({ ...annForm, body: e.target.value })} />
            <button type="submit" className="btn btn--primary btn--sm" style={{ justifySelf: "start" }}>Post Announcement</button>
          </form>
        )}

        <div style={{ display: "grid", gap: "0.75rem" }}>
          {announcements.map((a) => (
            <div key={a.id} className="card">
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
                <strong>{a.title}</strong>
                <span className="badge badge--muted">{a.audience_role}</span>
              </div>
              <p className="muted" style={{ margin: "0 0 0.4rem", fontSize: "0.88rem" }}>{a.body}</p>
              <small className="muted mono">Posted by {a.author_name}</small>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

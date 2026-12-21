import { useState } from "react";
import { KeyRound, Plus, RefreshCw, Trash2, UserCheck, UserPlus, UserX } from "lucide-react";
import ImageUploader from "./ImageUploader";

const ROLE_OPTIONS = [
  { value: "admin", label: "Admin / Principal Investigator" },
  { value: "hr", label: "HR / Operations Manager" },
  { value: "lead", label: "Lab / Wing Lead" },
  { value: "researcher", label: "Researcher" },
  { value: "intern", label: "Intern / Trainee" },
];

const TIER_OPTIONS = [
  "Principal Investigator",
  "Fellow Member",
  "Senior Member",
  "General Member",
  "Associate Member",
  "Training Member",
];

function generateTempPassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$";
  let out = "Cx";
  for (let i = 0; i < 10; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export default function AccountsManager({
  users,
  departments,
  wings,
  prefill,
  onClearPrefill,
  onRefresh,
  onNotify,
}) {
  const [form, setForm] = useState(() => ({
    full_name: prefill?.full_name || "",
    email: prefill?.email || "",
    password: generateTempPassword(),
    role: "researcher",
    department_slug: prefill?.department_slug || departments[0]?.slug || "",
    wing_name: prefill?.wing_name || "",
    membership_tier: "General Member",
    role_title: "Research Assistant",
    affiliation: prefill?.university || "IUBAT",
    photo_url: "/assets/img/team/placeholder.svg",
    application_id: prefill?.application_id || null,
  }));
  const [busy, setBusy] = useState(false);
  const [resetId, setResetId] = useState(null);
  const [resetPw, setResetPw] = useState("");

  // Sync if prefill changes from "Onboard as Member" click
  if (prefill && prefill.email && form.email !== prefill.email && form.application_id !== prefill.application_id) {
    setForm({
      full_name: prefill.full_name || "",
      email: prefill.email || "",
      password: generateTempPassword(),
      role: "researcher",
      department_slug: prefill.department_slug || departments[0]?.slug || "",
      wing_name: prefill.wing_name || "",
      membership_tier: "General Member",
      role_title: prefill.position_title || "Research Member",
      affiliation: prefill.university || "CIKI Lab — Center for Intelligence, Knowledge and Innovation",
      application_id: prefill.application_id || null,
    });
  }

  const createAccount = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to provision account.");
      onNotify(true, `Provisioned ${data.user.email} as ${data.user.role}. Share credentials securely with the member.`);
      if (onClearPrefill) onClearPrefill();
      setForm({
        full_name: "",
        email: "",
        password: generateTempPassword(),
        role: "researcher",
        department_slug: departments[0]?.slug || "",
        wing_name: "",
        membership_tier: "General Member",
        role_title: "Research Member",
        affiliation: "CIKI Lab — Center for Intelligence, Knowledge and Innovation",
        application_id: null,
      });
      await onRefresh();
    } catch (err) {
      onNotify(false, err.message);
    } finally {
      setBusy(false);
    }
  };

  const updateUser = async (payload, successMsg) => {
    try {
      const res = await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to update user.");
      onNotify(true, successMsg || "Account updated.");
      await onRefresh();
    } catch (err) {
      onNotify(false, err.message);
    }
  };

  const deleteUser = async (u) => {
    if (!window.confirm(`Delete account for ${u.email}?`)) return;
    try {
      const res = await fetch(`/api/users?id=${u.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Delete failed.");
      onNotify(true, `Deleted ${u.email}.`);
      await onRefresh();
    } catch (err) {
      onNotify(false, err.message);
    }
  };

  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <div className="card card--accent-top">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1rem" }}>
          <div>
            <span className="eyebrow">Admin Provisioning Only</span>
            <h2 style={{ fontSize: "1.3rem", margin: 0, display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <UserPlus size={18} color="var(--primary)" /> Create Member Account &amp; Assign Role
            </h2>
          </div>
          {form.application_id && (
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => onClearPrefill?.()}>
              Clear Applicant Prefill
            </button>
          )}
        </div>

        <form onSubmit={createAccount} style={{ display: "grid", gap: "1rem" }}>
          <div className="grid-3" style={{ gap: "0.9rem" }}>
            <div>
              <label className="muted" style={{ fontSize: "0.78rem" }}>Full Name *</label>
              <input className="input" required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="Member full name" />
            </div>
            <div>
              <label className="muted" style={{ fontSize: "0.78rem" }}>Login Email *</label>
              <input className="input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="member@cognexa.org" />
            </div>
            <div>
              <label className="muted" style={{ fontSize: "0.78rem" }}>Initial Password *</label>
              <div style={{ display: "flex", gap: "0.4rem" }}>
                <input className="input" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                <button type="button" className="icon-pill" title="Generate random password" onClick={() => setForm({ ...form, password: generateTempPassword() })}>
                  <RefreshCw size={15} />
                </button>
              </div>
            </div>

            <div>
              <label className="muted" style={{ fontSize: "0.78rem" }}>Portal Role (Controls View &amp; Access) *</label>
              <select className="select" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                {ROLE_OPTIONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </div>
            <div>
              <label className="muted" style={{ fontSize: "0.78rem" }}>Research Department</label>
              <select className="select" value={form.department_slug} onChange={(e) => setForm({ ...form, department_slug: e.target.value })}>
                <option value="">— None / Cross-Lab —</option>
                {departments.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="muted" style={{ fontSize: "0.78rem" }}>Operational Wing</label>
              <select className="select" value={form.wing_name} onChange={(e) => setForm({ ...form, wing_name: e.target.value })}>
                <option value="">— None —</option>
                {wings.map((w) => <option key={w} value={w}>{w}</option>)}
              </select>
            </div>

            <div>
              <label className="muted" style={{ fontSize: "0.78rem" }}>Membership Tier</label>
              <select className="select" value={form.membership_tier} onChange={(e) => setForm({ ...form, membership_tier: e.target.value })}>
                {TIER_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="muted" style={{ fontSize: "0.78rem" }}>Public Title</label>
              <input className="input" value={form.role_title} onChange={(e) => setForm({ ...form, role_title: e.target.value })} />
            </div>
            <div>
              <label className="muted" style={{ fontSize: "0.78rem" }}>Affiliation</label>
              <input className="input" value={form.affiliation} onChange={(e) => setForm({ ...form, affiliation: e.target.value })} />
            </div>
          </div>

          <ImageUploader
            label="Member Portrait Photo (Optional — Upload or URL)"
            value={form.photo_url}
            onChange={(url) => setForm((prev) => ({ ...prev, photo_url: url }))}
            onNotify={onNotify}
          />

          <button type="submit" className="btn btn--primary btn--sm" style={{ justifySelf: "start" }} disabled={busy}>
            <Plus size={15} /> {busy ? "Creating Account..." : "Create Member Account"}
          </button>
        </form>
      </div>

      {/* Existing Accounts Table */}
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Member</th>
              <th>Role (View)</th>
              <th>Department / Wing</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>
                  <strong style={{ display: "block" }}>{u.full_name}</strong>
                  <small className="muted mono">{u.email}</small>
                </td>
                <td>
                  <select
                    className="select"
                    style={{ minWidth: 165, padding: "0.35rem 0.6rem", fontSize: "0.82rem" }}
                    value={u.role}
                    onChange={(e) => updateUser({ id: u.id, role: e.target.value }, `Updated ${u.full_name}'s role to ${e.target.value}.`)}
                  >
                    {ROLE_OPTIONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                  </select>
                </td>
                <td>
                  <div style={{ fontSize: "0.82rem" }}>{u.department_slug || "—"}</div>
                  <small className="muted">{u.wing_name || u.membership_tier}</small>
                </td>
                <td>
                  <span className={`badge ${u.is_active ? "badge--emerald" : "badge--rose"}`}>
                    {u.is_active ? "Active" : "Disabled"}
                  </span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", alignItems: "center" }}>
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() => updateUser({ id: u.id, is_active: !u.is_active }, `${u.email} ${u.is_active ? "disabled" : "activated"}.`)}
                      title={u.is_active ? "Disable account" : "Activate account"}
                    >
                      {u.is_active ? <UserX size={14} /> : <UserCheck size={14} />}
                    </button>

                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() => {
                        setResetId(resetId === u.id ? null : u.id);
                        setResetPw(generateTempPassword());
                      }}
                      title="Reset password"
                    >
                      <KeyRound size={14} />
                    </button>

                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => deleteUser(u)} title="Delete account">
                      <Trash2 size={14} />
                    </button>
                  </div>

                  {resetId === u.id && (
                    <div style={{ display: "flex", gap: "0.4rem", marginTop: "0.5rem" }}>
                      <input
                        className="input"
                        style={{ padding: "0.32rem 0.6rem", fontSize: "0.8rem", minWidth: 140 }}
                        value={resetPw}
                        onChange={(e) => setResetPw(e.target.value)}
                      />
                      <button
                        type="button"
                        className="btn btn--primary btn--sm"
                        onClick={async () => {
                          await updateUser({ id: u.id, new_password: resetPw }, `Password reset for ${u.email}.`);
                          setResetId(null);
                        }}
                      >
                        Save
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

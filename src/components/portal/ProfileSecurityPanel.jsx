import { useState } from "react";
import { Lock, Save } from "lucide-react";

export default function ProfileSecurityPanel({
  user,
  myProfile,
  onRefresh,
  onNotify,
}) {
  const [profileForm, setProfileForm] = useState(() => ({
    quote: myProfile?.quote || "",
    bio: Array.isArray(myProfile?.bio) ? myProfile.bio.join("\n\n") : myProfile?.bio || "",
    interests: Array.isArray(myProfile?.interests) ? myProfile.interests.join(", ") : "",
    photo_url: myProfile?.photo_url || "/assets/img/team/placeholder.svg",
    scholar: myProfile?.links?.scholar || "",
    orcid: myProfile?.links?.orcid || "",
    linkedin: myProfile?.links?.linkedin || "",
    github: myProfile?.links?.github || "",
    website: myProfile?.links?.website || "",
  }));

  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/workspace", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          kind: "profile",
          quote: profileForm.quote,
          bio: profileForm.bio,
          interests: profileForm.interests,
          photo_url: profileForm.photo_url,
          links: {
            email: user.email,
            scholar: profileForm.scholar,
            orcid: profileForm.orcid,
            linkedin: profileForm.linkedin,
            github: profileForm.github,
            website: profileForm.website,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to update profile.");
      onNotify(true, "Public researcher profile updated.");
      await onRefresh();
    } catch (err) {
      onNotify(false, err.message);
    }
  };

  const updatePassword = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/auth", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(pwForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to change password.");
      onNotify(true, data.message);
      setPwForm({ currentPassword: "", newPassword: "" });
    } catch (err) {
      onNotify(false, err.message);
    }
  };

  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {myProfile && (
        <form onSubmit={saveProfile} className="card card--accent-top" style={{ display: "grid", gap: "0.95rem" }}>
          <div>
            <span className="eyebrow">Public Directory Sync</span>
            <h2 style={{ fontSize: "1.3rem", margin: 0 }}>Edit My Public Profile (/team/{myProfile.slug})</h2>
          </div>

          {user.role !== "intern" && (
            <div>
              <label className="muted" style={{ fontSize: "0.78rem" }}>Research Quote / Motto</label>
              <input className="input" value={profileForm.quote} onChange={(e) => setProfileForm({ ...profileForm, quote: e.target.value })} />
            </div>
          )}

          <div>
            <label className="muted" style={{ fontSize: "0.78rem" }}>Biography (separate paragraphs with blank line)</label>
            <textarea className="textarea" rows={4} value={profileForm.bio} onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })} />
          </div>

          <div className="grid-2" style={{ gap: "0.85rem" }}>
            <div>
              <label className="muted" style={{ fontSize: "0.78rem" }}>Research Interests (comma-separated)</label>
              <input className="input" value={profileForm.interests} onChange={(e) => setProfileForm({ ...profileForm, interests: e.target.value })} />
            </div>
            <div>
              <label className="muted" style={{ fontSize: "0.78rem" }}>Photo URL</label>
              <input className="input" value={profileForm.photo_url} onChange={(e) => setProfileForm({ ...profileForm, photo_url: e.target.value })} />
            </div>
            <div>
              <label className="muted" style={{ fontSize: "0.78rem" }}>ORCID iD URL</label>
              <input className="input" value={profileForm.orcid} onChange={(e) => setProfileForm({ ...profileForm, orcid: e.target.value })} />
            </div>
            <div>
              <label className="muted" style={{ fontSize: "0.78rem" }}>Google Scholar URL</label>
              <input className="input" value={profileForm.scholar} onChange={(e) => setProfileForm({ ...profileForm, scholar: e.target.value })} />
            </div>
            <div>
              <label className="muted" style={{ fontSize: "0.78rem" }}>GitHub URL</label>
              <input className="input" value={profileForm.github} onChange={(e) => setProfileForm({ ...profileForm, github: e.target.value })} />
            </div>
            <div>
              <label className="muted" style={{ fontSize: "0.78rem" }}>LinkedIn URL</label>
              <input className="input" value={profileForm.linkedin} onChange={(e) => setProfileForm({ ...profileForm, linkedin: e.target.value })} />
            </div>
          </div>

          <button type="submit" className="btn btn--primary btn--sm" style={{ justifySelf: "start" }}>
            <Save size={14} /> Save Public Profile
          </button>
        </form>
      )}

      <form onSubmit={updatePassword} className="card" style={{ display: "grid", gap: "0.9rem", maxWidth: 520 }}>
        <h3 style={{ margin: 0, display: "flex", alignItems: "center", gap: "0.45rem" }}>
          <Lock size={17} color="var(--primary)" /> Change My Password
        </h3>
        <div>
          <label className="muted" style={{ fontSize: "0.78rem" }}>Current Password</label>
          <input className="input" type="password" required value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} />
        </div>
        <div>
          <label className="muted" style={{ fontSize: "0.78rem" }}>New Password (min 8 chars)</label>
          <input className="input" type="password" required minLength={8} value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} />
        </div>
        <button type="submit" className="btn btn--primary btn--sm" style={{ justifySelf: "start" }}>
          Update Password
        </button>
      </form>
    </div>
  );
}

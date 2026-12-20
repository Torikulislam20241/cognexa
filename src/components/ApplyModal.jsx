import { useEffect } from "react";
import Icon from "./Icon";
import { site } from "../data/site";
import { departments } from "../data/departments";
import { positions } from "../data/positions";

const affiliations = [
  "Undergraduate Student",
  "Graduate Student (MSc / PhD)",
  "Faculty / Researcher",
  "Industry Professional",
  "Other",
];

// Applicant form popup. Submits (multipart, so the résumé is attached) to
// FormSubmit, which emails everything to site.applyRecipient. No backend.
export default function ApplyModal({ open, onClose, presetPosition = "" }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const action = `https://formsubmit.co/${site.applyRecipient}`;
  // After a successful send, FormSubmit redirects back to the Open Positions page.
  const nextUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${window.location.pathname}#/open-positions`
      : "/";

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-title"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal">
        <div className="modal__head">
          <h3 id="apply-title">Applicant Form</h3>
          <button className="modal__close" onClick={onClose} aria-label="Close form">
            <Icon name="close" size={20} />
          </button>
        </div>

        <form className="modal__body" action={action} method="POST" encType="multipart/form-data">
          {/* FormSubmit configuration (hidden) */}
          <input type="hidden" name="_subject" value="New application — Cognexa Open Positions" />
          <input type="hidden" name="_template" value="table" />
          <input type="hidden" name="_captcha" value="false" />
          <input type="hidden" name="_next" value={nextUrl} />
          {/* honeypot: bots fill this, humans don't */}
          <input type="text" name="_honey" tabIndex="-1" autoComplete="off" style={{ display: "none" }} />

          <div className="form-field">
            <label htmlFor="af-name">Name</label>
            <input id="af-name" name="Name" type="text" required autoComplete="name" />
          </div>

          <div className="form-field">
            <label htmlFor="af-affil">Current Affiliation</label>
            <select id="af-affil" name="Current Affiliation" required defaultValue="">
              <option value="" disabled>— select —</option>
              {affiliations.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="af-email">E-Mail</label>
            <input id="af-email" name="Email" type="email" required autoComplete="email" />
          </div>

          <div className="form-field">
            <label htmlFor="af-phone">Phone</label>
            <input id="af-phone" name="Phone" type="tel" autoComplete="tel" />
          </div>

          <div className="form-field">
            <label htmlFor="af-team">Interested Research Team</label>
            <select id="af-team" name="Interested Research Team" required defaultValue="">
              <option value="" disabled>— select —</option>
              {departments.map((d) => <option key={d.name} value={d.name}>{d.name}</option>)}
              <option value="General / Not sure">General / Not sure</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="af-position">Apply Position</label>
            <select id="af-position" name="Apply Position" required defaultValue={presetPosition}>
              <option value="" disabled>— select —</option>
              {positions.map((p) => <option key={p.title} value={p.title}>{p.title}</option>)}
              <option value="General Application">General Application</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="af-exp">Previous Experience</label>
            <textarea id="af-exp" name="Previous Experience" rows="4"></textarea>
          </div>

          <div className="form-field">
            <label htmlFor="af-resume">Résumé</label>
            <input id="af-resume" name="Resume" type="file" accept=".pdf,.doc,.docx" />
            <p className="form-note" style={{ margin: "6px 0 0", fontSize: "0.8rem", color: "var(--text-dim)" }}>
              PDF, DOC, or DOCX.
            </p>
          </div>

          <button type="submit" className="btn btn--primary" style={{ width: "100%", justifyContent: "center" }}>
            Submit Application <Icon name="arrowRight" size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}

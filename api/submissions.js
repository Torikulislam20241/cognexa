import { ensureDbReady } from "../server/ensureDb.js";
import { one, query } from "../server/db.js";
import { json, requireAuth } from "../server/auth.js";
import { readBody, sanitizeString } from "../server/helpers.js";

export async function GET(request) {
  try {
    await ensureDbReady();
    const { error, user } = await requireAuth(request, ["admin", "hr", "lead"]);
    if (error) return error;

    const url = new URL(request.url);
    const kind = url.searchParams.get("kind") || "all";

    let applications = [];
    let contacts = [];

    if (kind === "all" || kind === "applications") {
      if (user.role === "lead") {
        // Lab leads see applicants who selected their department or general pool
        applications = await query(
          `SELECT id, position_slug, position_title, full_name, email, phone, current_location,
                  university, education, qualification, orcid, linkedin_url, portfolio_url,
                  preferred_team, department_slugs, skills, experience, cover_letter,
                  availability, compensation, avatar_name, cv_name, status, reviewer_notes, created_at
           FROM applications
           WHERE department_slugs ? $1 OR department_slugs = '[]'::jsonb
           ORDER BY id DESC`,
          [user.department_slug || ""]
        );
      } else {
        applications = await query(
          `SELECT id, position_slug, position_title, full_name, email, phone, current_location,
                  university, education, qualification, orcid, linkedin_url, portfolio_url,
                  preferred_team, department_slugs, skills, experience, cover_letter,
                  availability, compensation, avatar_name, avatar_data, cv_name, cv_data,
                  status, reviewer_notes, created_at
           FROM applications ORDER BY id DESC`
        );
      }
    }

    if ((kind === "all" || kind === "contacts") && (user.role === "admin" || user.role === "hr")) {
      contacts = await query(`SELECT * FROM contact_messages ORDER BY id DESC`);
    }

    return json({ applications, contacts });
  } catch (err) {
    console.error("GET /api/submissions failed:", err);
    return json({ error: "Failed to fetch submissions." }, 500);
  }
}

export async function PATCH(request) {
  try {
    await ensureDbReady();
    const { error, user } = await requireAuth(request, ["admin", "hr", "lead"]);
    if (error) return error;

    const body = await readBody(request);
    if (!body || !body.id || !body.kind) {
      return json({ error: "Kind and ID are required." }, 400);
    }

    if (body.kind === "application") {
      if (user.role === "lead") {
        // Leads can add recommendation notes, while HR/Admin manage final recruitment status
        const updated = await one(
          `UPDATE applications SET reviewer_notes = $1, reviewed_by = $2 WHERE id = $3 RETURNING id, status, reviewer_notes`,
          [sanitizeString(body.reviewer_notes, 2000), user.id, Number(body.id)]
        );
        return json({ item: updated });
      }
      const status = sanitizeString(body.status, 40) || "New";
      const updated = await one(
        `UPDATE applications SET status = $1, reviewer_notes = $2, reviewed_by = $3 WHERE id = $4
         RETURNING id, status, reviewer_notes`,
        [status, sanitizeString(body.reviewer_notes, 2000), user.id, Number(body.id)]
      );
      return json({ item: updated });
    }

    if (body.kind === "contact") {
      if (user.role === "lead") return json({ error: "HR or Admin only." }, 403);
      const updated = await one(
        `UPDATE contact_messages SET status = $1, admin_notes = $2 WHERE id = $3 RETURNING *`,
        [sanitizeString(body.status, 40) || "Unread", sanitizeString(body.admin_notes, 2000), Number(body.id)]
      );
      return json({ item: updated });
    }

    return json({ error: "Unsupported kind." }, 400);
  } catch (err) {
    console.error("PATCH /api/submissions failed:", err);
    return json({ error: "Failed to update submission." }, 500);
  }
}

export async function DELETE(request) {
  try {
    await ensureDbReady();
    const { error } = await requireAuth(request, ["admin"]);
    if (error) return error;

    const url = new URL(request.url);
    const kind = url.searchParams.get("kind");
    const id = Number(url.searchParams.get("id"));
    if (!id) return json({ error: "ID is required." }, 400);

    if (kind === "application") {
      await query(`DELETE FROM applications WHERE id = $1`, [id]);
    } else if (kind === "contact") {
      await query(`DELETE FROM contact_messages WHERE id = $1`, [id]);
    } else {
      return json({ error: "Invalid kind." }, 400);
    }
    return json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/submissions failed:", err);
    return json({ error: "Failed to delete submission." }, 500);
  }
}

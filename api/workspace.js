import { put } from "@vercel/blob";
import { ensureDbReady } from "../server/ensureDb.js";
import { one, query } from "../server/db.js";
import { json, requireAuth } from "../server/auth.js";
import { asArray, readBody, sanitizeString, slugify } from "../server/helpers.js";

const ALLOWED_IMAGE_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
]);

export async function GET(request) {
  try {
    await ensureDbReady();
    const { error, user } = await requireAuth(request);
    if (error) return error;

    let tasks = [];
    if (user.role === "admin" || user.role === "hr") {
      tasks = await query(
        `SELECT t.*, u.full_name AS assigned_name, u.email AS assigned_email
         FROM workspace_tasks t
         LEFT JOIN users u ON u.id = t.assigned_to_user_id
         ORDER BY t.id DESC`
      );
    } else if (user.role === "lead") {
      tasks = await query(
        `SELECT t.*, u.full_name AS assigned_name, u.email AS assigned_email
         FROM workspace_tasks t
         LEFT JOIN users u ON u.id = t.assigned_to_user_id
         WHERE t.department_slug = $1 OR t.assigned_to_user_id = $2 OR t.created_by = $2
         ORDER BY t.id DESC`,
        [user.department_slug || "", user.id]
      );
    } else {
      tasks = await query(
        `SELECT t.*, u.full_name AS assigned_name
         FROM workspace_tasks t
         LEFT JOIN users u ON u.id = t.assigned_to_user_id
         WHERE t.assigned_to_user_id = $1 OR (t.assigned_role = $2 AND t.department_slug = $3)
         ORDER BY t.id DESC`,
        [user.id, user.role, user.department_slug || ""]
      );
    }

    let logs = [];
    if (user.role === "admin" || user.role === "hr") {
      logs = await query(
        `SELECT l.*, u.full_name, u.role, u.email
         FROM workspace_logs l
         JOIN users u ON u.id = l.user_id
         ORDER BY l.id DESC`
      );
    } else if (user.role === "lead") {
      logs = await query(
        `SELECT l.*, u.full_name, u.role, u.email
         FROM workspace_logs l
         JOIN users u ON u.id = l.user_id
         WHERE l.department_slug = $1 OR l.user_id = $2
         ORDER BY l.id DESC`,
        [user.department_slug || "", user.id]
      );
    } else {
      logs = await query(
        `SELECT l.*, u.full_name, u.role, u.email
         FROM workspace_logs l
         JOIN users u ON u.id = l.user_id
         WHERE l.user_id = $1
         ORDER BY l.id DESC`,
        [user.id]
      );
    }

    const announcements = await query(
      `SELECT * FROM workspace_announcements
       WHERE audience_role = 'all' OR audience_role = $1 OR $2 = 'admin'
       ORDER BY id DESC LIMIT 20`,
      [user.role, user.role]
    );

    const myProfile = user.member_slug
      ? await one(`SELECT * FROM team_members WHERE slug = $1`, [user.member_slug])
      : null;

    const myPublications = user.member_slug
      ? await query(
          `SELECT * FROM publications WHERE author_slugs ? $1 OR submitted_by = $2 ORDER BY year DESC, id DESC`,
          [user.member_slug, user.id]
        )
      : await query(`SELECT * FROM publications WHERE submitted_by = $1 ORDER BY year DESC, id DESC`, [user.id]);

    return json({
      tasks,
      logs,
      announcements,
      myProfile,
      myPublications,
    });
  } catch (err) {
    console.error("GET /api/workspace failed:", err);
    return json({ error: "Failed to load workspace data." }, 500);
  }
}

export async function POST(request) {
  try {
    await ensureDbReady();
    const { error, user } = await requireAuth(request);
    if (error) return error;

    const body = await readBody(request);
    if (!body) return json({ error: "Invalid JSON payload." }, 400);

    if (body.kind === "upload") {
      const dataUrl = String(body.dataUrl || "");
      const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
      if (!match) {
        return json({ error: "Please select a valid image file (JPG, PNG, or WebP)." }, 400);
      }
      const mime = match[1].toLowerCase();
      if (!ALLOWED_IMAGE_MIME.has(mime)) {
        return json({ error: `Unsupported image type: ${mime}` }, 400);
      }
      const buffer = Buffer.from(match[2], "base64");
      if (buffer.length > 3 * 1024 * 1024) {
        return json({ error: "Image file is too large (max 3 MB)." }, 400);
      }

      const ext = mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : mime === "image/gif" ? "gif" : mime === "image/svg+xml" ? "svg" : "jpg";
      const safeBase = slugify(String(body.filename || "photo").replace(/\.[^.]+$/, "")) || "photo";

      if (process.env.BLOB_READ_WRITE_TOKEN) {
        const blob = await put(`cognexa/${Date.now()}-${safeBase}.${ext}`, buffer, {
          access: "public",
          contentType: mime,
          token: process.env.BLOB_READ_WRITE_TOKEN,
        });
        return json({ url: blob.url, storage: "vercel-blob" }, 201);
      }

      // Fallback when BLOB_READ_WRITE_TOKEN isn't configured locally
      return json({ url: dataUrl, storage: "inline" }, 201);
    }

    if (body.kind === "task") {
      if (!["admin", "hr", "lead"].includes(user.role)) {
        return json({ error: "Only Admin, HR, or Lab Leads can create tasks." }, 403);
      }
      const title = sanitizeString(body.title, 220);
      if (!title) return json({ error: "Task title is required." }, 400);

      const created = await one(
        `INSERT INTO workspace_tasks (
          title, description, assigned_to_user_id, assigned_role,
          department_slug, wing_name, priority, status, due_date, created_by
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,'Pending',$8,$9)
        RETURNING *`,
        [
          title,
          sanitizeString(body.description, 2000),
          body.assigned_to_user_id ? Number(body.assigned_to_user_id) : null,
          sanitizeString(body.assigned_role, 32),
          sanitizeString(body.department_slug, 120) || user.department_slug || "",
          sanitizeString(body.wing_name, 120) || user.wing_name || "",
          sanitizeString(body.priority, 32) || "Medium",
          sanitizeString(body.due_date, 40),
          user.id,
        ]
      );
      return json({ task: created }, 201);
    }

    if (body.kind === "log") {
      const title = sanitizeString(body.title, 220);
      const content = sanitizeString(body.content, 4000);
      if (!title || !content) {
        return json({ error: "Log title and content are required." }, 400);
      }
      const created = await one(
        `INSERT INTO workspace_logs (user_id, log_type, title, content, department_slug, review_status)
         VALUES ($1,$2,$3,$4,$5,'Submitted') RETURNING *`,
        [
          user.id,
          user.role === "intern" ? "training_log" : sanitizeString(body.log_type, 40) || "weekly_update",
          title,
          content,
          sanitizeString(body.department_slug, 120) || user.department_slug || "",
        ]
      );
      return json({ log: created }, 201);
    }

    if (body.kind === "announcement") {
      if (!["admin", "hr", "lead"].includes(user.role)) {
        return json({ error: "Only Admin, HR, or Leads can post announcements." }, 403);
      }
      const title = sanitizeString(body.title, 220);
      const msgBody = sanitizeString(body.body, 3000);
      if (!title || !msgBody) {
        return json({ error: "Announcement title and message are required." }, 400);
      }
      const created = await one(
        `INSERT INTO workspace_announcements (title, body, audience_role, department_slug, author_id, author_name)
         VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
        [
          title,
          msgBody,
          sanitizeString(body.audience_role, 32) || "all",
          sanitizeString(body.department_slug, 120) || "",
          user.id,
          user.full_name,
        ]
      );
      return json({ announcement: created }, 201);
    }

    return json({ error: "Unsupported workspace item." }, 400);
  } catch (err) {
    console.error("POST /api/workspace failed:", err);
    return json({ error: err.message || "Failed to create workspace entry." }, 500);
  }
}

export async function PATCH(request) {
  try {
    await ensureDbReady();
    const { error, user } = await requireAuth(request);
    if (error) return error;

    const body = await readBody(request);
    if (!body) return json({ error: "Invalid JSON payload." }, 400);

    if (body.kind === "task" && body.id) {
      const task = await one(`SELECT * FROM workspace_tasks WHERE id = $1`, [Number(body.id)]);
      if (!task) return json({ error: "Task not found." }, 404);
      const allowed =
        user.role === "admin" ||
        user.role === "hr" ||
        (user.role === "lead" && task.department_slug === user.department_slug) ||
        task.assigned_to_user_id === user.id ||
        task.assigned_role === user.role;
      if (!allowed) return json({ error: "Permission denied for this task." }, 403);

      const status = sanitizeString(body.status, 40) || task.status;
      const updated = await one(
        `UPDATE workspace_tasks SET status = $1, updated_at = now() WHERE id = $2 RETURNING *`,
        [status, task.id]
      );
      return json({ task: updated });
    }

    if (body.kind === "log" && body.id) {
      if (!["admin", "hr", "lead"].includes(user.role)) {
        return json({ error: "Only Admin, HR, or Lab Leads can review logs." }, 403);
      }
      const updated = await one(
        `UPDATE workspace_logs SET review_status = $1, lead_feedback = $2 WHERE id = $3 RETURNING *`,
        [
          sanitizeString(body.review_status, 40) || "Reviewed",
          sanitizeString(body.lead_feedback, 2000),
          Number(body.id),
        ]
      );
      return json({ log: updated });
    }

    if (body.kind === "profile") {
      if (!user.member_slug) {
        return json({ error: "No public researcher profile is linked to this account yet." }, 400);
      }
      const existing = await one(`SELECT * FROM team_members WHERE slug = $1`, [user.member_slug]);
      if (!existing) return json({ error: "Linked profile not found." }, 404);

      const bioArr = Array.isArray(body.bio)
        ? body.bio
        : String(body.bio || "")
            .split(/\n{2,}/)
            .map((s) => s.trim())
            .filter(Boolean);

      const updated = await one(
        `UPDATE team_members
         SET quote = $1, bio = $2::jsonb, interests = $3::jsonb, links = $4::jsonb, photo_url = $5
         WHERE slug = $6
         RETURNING *`,
        [
          user.role === "intern" ? existing.quote : sanitizeString(body.quote, 500),
          JSON.stringify(bioArr.length ? bioArr : existing.bio),
          JSON.stringify(asArray(body.interests)),
          JSON.stringify(typeof body.links === "object" && body.links ? body.links : existing.links),
          sanitizeString(body.photo_url, 500000) || existing.photo_url,
          user.member_slug,
        ]
      );
      return json({ profile: updated });
    }

    return json({ error: "Unsupported workspace patch." }, 400);
  } catch (err) {
    console.error("PATCH /api/workspace failed:", err);
    return json({ error: "Failed to update workspace." }, 500);
  }
}

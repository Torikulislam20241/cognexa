import { ensureDbReady } from "../server/ensureDb.js";
import { one, query } from "../server/db.js";
import { hashPassword, json, requireAuth, ROLES } from "../server/auth.js";
import { readBody, sanitizeString, slugify } from "../server/helpers.js";

const ROLE_DEFAULT_GROUP = {
  admin: "Principal Investigator",
  hr: "Management & Operations",
  lead: "Investigators & Lab Leads",
  researcher: "Research Assistants",
  intern: "Interns & Research Students",
};

export async function GET(request) {
  try {
    await ensureDbReady();
    const { error, user } = await requireAuth(request, ["admin", "hr", "lead"]);
    if (error) return error;

    let rows;
    if (user.role === "admin" || user.role === "hr") {
      rows = await query(
        `SELECT id, email, full_name, role, member_slug, department_slug, wing_name,
                membership_tier, is_active, last_login_at, created_at
         FROM users ORDER BY id DESC`
      );
    } else {
      // Lab leads can view directory members in their department for task assignment
      rows = await query(
        `SELECT id, email, full_name, role, member_slug, department_slug, wing_name,
                membership_tier, is_active, last_login_at, created_at
         FROM users
         WHERE department_slug = $1 OR role IN ('researcher', 'intern')
         ORDER BY id DESC`,
        [user.department_slug || ""]
      );
    }
    return json({ users: rows });
  } catch (err) {
    console.error("GET /api/users failed:", err);
    return json({ error: "Failed to fetch member accounts." }, 500);
  }
}

export async function POST(request) {
  try {
    await ensureDbReady();
    // Strict security: Only Admin can provision accounts, set passwords, and assign roles.
    const { error, user: adminUser } = await requireAuth(request, ["admin"]);
    if (error) return error;

    const body = await readBody(request);
    if (!body) return json({ error: "Invalid JSON payload." }, 400);

    const email = sanitizeString(body.email, 180).toLowerCase();
    const password = String(body.password || "");
    const fullName = sanitizeString(body.full_name, 160);
    const role = sanitizeString(body.role, 32);
    const departmentSlug = sanitizeString(body.department_slug, 120);
    const wingName = sanitizeString(body.wing_name, 120);
    const membershipTier = sanitizeString(body.membership_tier, 80) || "General Member";
    const roleTitle = sanitizeString(body.role_title, 160) || membershipTier;
    const affiliation = sanitizeString(body.affiliation, 200) || "Cognexa — CIKI Research Lab";
    const photoUrl = sanitizeString(body.photo_url, 500000) || "/assets/img/team/placeholder.svg";
    const createPublicProfile = body.create_public_profile !== false;

    if (!email || !email.includes("@") || !fullName) {
      return json({ error: "Full name and a valid email are required." }, 400);
    }
    if (password.length < 6) {
      return json({ error: "Initial password must be at least 6 characters." }, 400);
    }
    if (!ROLES.includes(role)) {
      return json({ error: "Invalid role selected." }, 400);
    }

    const exists = await one(`SELECT id FROM users WHERE LOWER(email) = $1`, [email]);
    if (exists) {
      return json({ error: "An account with this email already exists." }, 409);
    }

    let memberSlug = sanitizeString(body.member_slug, 120);
    if (!memberSlug && createPublicProfile) {
      const base = slugify(fullName) || "member";
      const conflict = await one(`SELECT id FROM team_members WHERE slug = $1`, [base]);
      memberSlug = conflict ? `${base}-${Date.now().toString().slice(-4)}` : base;

      await query(
        `INSERT INTO team_members (
          slug, name, role_title, group_name, membership_tier, badge, affiliation,
          wing_name, wing_role, photo_url, bio, interests, department_slugs, links, sort_order
        ) VALUES (
          $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,'[]'::jsonb,$12::jsonb,$13::jsonb,99
        )`,
        [
          memberSlug,
          fullName,
          roleTitle,
          ROLE_DEFAULT_GROUP[role] || "Research Assistants",
          membershipTier,
          membershipTier,
          affiliation,
          wingName,
          wingName ? `${roleTitle}` : "",
          photoUrl,
          JSON.stringify([`${fullName} is a ${roleTitle} at Cognexa.`]),
          JSON.stringify(departmentSlug ? [departmentSlug] : []),
          JSON.stringify({ email }),
        ]
      );
    }

    const passwordHash = hashPassword(password);
    const created = await one(
      `INSERT INTO users (
        email, password_hash, full_name, role, member_slug, department_slug,
        wing_name, membership_tier, is_active, created_by
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      RETURNING id, email, full_name, role, member_slug, department_slug, wing_name, membership_tier, is_active, created_at`,
      [
        email,
        passwordHash,
        fullName,
        role,
        memberSlug,
        departmentSlug,
        wingName,
        membershipTier,
        body.is_active !== false,
        adminUser.id,
      ]
    );

    if (body.application_id) {
      await query(
        `UPDATE applications SET status = 'Accepted', reviewed_by = $1 WHERE id = $2`,
        [adminUser.id, Number(body.application_id)]
      );
    }

    return json({ user: created }, 201);
  } catch (err) {
    console.error("POST /api/users failed:", err);
    return json({ error: "Failed to provision member account." }, 500);
  }
}

export async function PATCH(request) {
  try {
    await ensureDbReady();
    const { error, user: adminUser } = await requireAuth(request, ["admin"]);
    if (error) return error;

    const body = await readBody(request);
    if (!body || !body.id) return json({ error: "User ID is required." }, 400);

    const targetId = Number(body.id);
    const existing = await one(`SELECT * FROM users WHERE id = $1`, [targetId]);
    if (!existing) return json({ error: "User not found." }, 404);

    if (targetId === adminUser.id && body.is_active === false) {
      return json({ error: "You cannot deactivate your own active admin account." }, 400);
    }
    if (targetId === adminUser.id && body.role && body.role !== "admin") {
      return json({ error: "You cannot downgrade your own admin role." }, 400);
    }

    const nextRole = body.role && ROLES.includes(body.role) ? body.role : existing.role;
    const nextName = body.full_name !== undefined ? sanitizeString(body.full_name, 160) : existing.full_name;
    const nextEmail = body.email !== undefined ? sanitizeString(body.email, 180).toLowerCase() : existing.email;
    const nextDept = body.department_slug !== undefined ? sanitizeString(body.department_slug, 120) : existing.department_slug;
    const nextWing = body.wing_name !== undefined ? sanitizeString(body.wing_name, 120) : existing.wing_name;
    const nextTier = body.membership_tier !== undefined ? sanitizeString(body.membership_tier, 80) : existing.membership_tier;
    const nextActive = typeof body.is_active === "boolean" ? body.is_active : existing.is_active;

    let nextHash = existing.password_hash;
    if (body.new_password) {
      if (String(body.new_password).length < 6) {
        return json({ error: "Reset password must be at least 6 characters." }, 400);
      }
      nextHash = hashPassword(String(body.new_password));
    }

    const updated = await one(
      `UPDATE users
       SET email = $1, full_name = $2, role = $3, department_slug = $4,
           wing_name = $5, membership_tier = $6, is_active = $7,
           password_hash = $8, updated_at = now()
       WHERE id = $9
       RETURNING id, email, full_name, role, member_slug, department_slug, wing_name, membership_tier, is_active, last_login_at, created_at`,
      [nextEmail, nextName, nextRole, nextDept, nextWing, nextTier, nextActive, nextHash, targetId]
    );

    if (existing.member_slug && body.sync_profile !== false) {
      await query(
        `UPDATE team_members
         SET name = $1, membership_tier = $2, wing_name = $3
         WHERE slug = $4`,
        [nextName, nextTier, nextWing, existing.member_slug]
      );
    }

    return json({ user: updated });
  } catch (err) {
    console.error("PATCH /api/users failed:", err);
    return json({ error: "Failed to update account." }, 500);
  }
}

export async function DELETE(request) {
  try {
    await ensureDbReady();
    const { error, user: adminUser } = await requireAuth(request, ["admin"]);
    if (error) return error;

    const url = new URL(request.url);
    const id = Number(url.searchParams.get("id"));
    if (!id) return json({ error: "User ID is required." }, 400);
    if (id === adminUser.id) {
      return json({ error: "Cannot delete your own admin account." }, 400);
    }

    await query(`DELETE FROM users WHERE id = $1`, [id]);
    return json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/users failed:", err);
    return json({ error: "Failed to delete account." }, 500);
  }
}

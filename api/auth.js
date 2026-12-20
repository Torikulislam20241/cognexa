import { ensureDbReady } from "../server/ensureDb.js";
import { one, query } from "../server/db.js";
import {
  buildClearSessionCookie,
  buildSessionCookie,
  createSessionToken,
  getSessionUser,
  hashPassword,
  json,
  requireAuth,
  ROLE_META,
  verifyPassword,
} from "../server/auth.js";
import { readBody, sanitizeString } from "../server/helpers.js";

export async function GET(request) {
  try {
    await ensureDbReady();
    const user = await getSessionUser(request);
    if (!user) {
      return json({ authenticated: false, user: null }, 200);
    }
    return json({
      authenticated: true,
      user: {
        ...user,
        roleMeta: ROLE_META[user.role] || ROLE_META.researcher,
      },
    });
  } catch (err) {
    console.error("GET /api/auth failed:", err);
    return json({ error: "Failed to check session." }, 500);
  }
}

export async function POST(request) {
  try {
    await ensureDbReady();
    const body = await readBody(request);
    if (!body) return json({ error: "Invalid JSON payload." }, 400);

    const email = sanitizeString(body.email, 180).toLowerCase();
    const password = String(body.password || "");
    if (!email || !password) {
      return json({ error: "Email and password are required." }, 400);
    }

    const user = await one(
      `SELECT id, email, password_hash, full_name, role, member_slug, department_slug, wing_name, membership_tier, is_active
       FROM users
       WHERE LOWER(email) = $1`,
      [email]
    );

    if (!user || !verifyPassword(password, user.password_hash)) {
      return json({ error: "Invalid email or password." }, 401);
    }
    if (!user.is_active) {
      return json(
        { error: "This account is currently deactivated. Contact your Cognexa administrator." },
        403
      );
    }

    await query(`UPDATE users SET last_login_at = now() WHERE id = $1`, [user.id]);

    const token = createSessionToken(user);
    const { password_hash: _ignored, ...safeUser } = user;
    return json(
      {
        authenticated: true,
        user: {
          ...safeUser,
          roleMeta: ROLE_META[safeUser.role] || ROLE_META.researcher,
        },
      },
      200,
      { "Set-Cookie": buildSessionCookie(token, request) }
    );
  } catch (err) {
    console.error("POST /api/auth failed:", err);
    return json({ error: "Sign-in failed. Please try again." }, 500);
  }
}

export async function PATCH(request) {
  try {
    await ensureDbReady();
    const { error, user } = await requireAuth(request);
    if (error) return error;

    const body = await readBody(request);
    if (!body) return json({ error: "Invalid JSON payload." }, 400);

    const currentPassword = String(body.currentPassword || "");
    const newPassword = String(body.newPassword || "");
    if (!currentPassword || newPassword.length < 8) {
      return json(
        { error: "Current password and a new password (min 8 chars) are required." },
        400
      );
    }

    const record = await one(`SELECT id, password_hash FROM users WHERE id = $1`, [user.id]);
    if (!record || !verifyPassword(currentPassword, record.password_hash)) {
      return json({ error: "Current password is incorrect." }, 400);
    }

    const nextHash = hashPassword(newPassword);
    await query(`UPDATE users SET password_hash = $1, updated_at = now() WHERE id = $2`, [
      nextHash,
      user.id,
    ]);
    return json({ ok: true, message: "Password updated successfully." });
  } catch (err) {
    console.error("PATCH /api/auth failed:", err);
    return json({ error: "Failed to update password." }, 500);
  }
}

export async function DELETE(request) {
  try {
    return json(
      { authenticated: false, ok: true },
      200,
      { "Set-Cookie": buildClearSessionCookie(request) }
    );
  } catch (err) {
    console.error("DELETE /api/auth failed:", err);
    return json({ error: "Failed to sign out." }, 500);
  }
}

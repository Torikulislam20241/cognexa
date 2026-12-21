import { ensureDbReady } from "../server/ensureDb.js";
import { one, query } from "../server/db.js";
import { json, requireAuth } from "../server/auth.js";
import { asArray, readBody, sanitizeString, slugify } from "../server/helpers.js";

const RESOURCE_ROLES = {
  site: { read: ["admin", "hr", "lead"], write: ["admin"] },
  departments: { read: ["admin", "hr", "lead", "researcher", "intern"], write: ["admin", "lead"] },
  members: { read: ["admin", "hr", "lead", "researcher", "intern"], write: ["admin", "hr"] },
  publications: { read: ["admin", "hr", "lead", "researcher", "intern"], write: ["admin", "lead", "researcher"] },
  news_events: { read: ["admin", "hr", "lead", "researcher", "intern"], write: ["admin", "hr", "lead"] },
  positions: { read: ["admin", "hr", "lead"], write: ["admin", "hr"] },
  gallery: { read: ["admin", "hr", "lead", "researcher", "intern"], write: ["admin", "hr", "lead"] },
};

export async function GET(request) {
  try {
    await ensureDbReady();
    const { error, user } = await requireAuth(request);
    if (error) return error;

    const url = new URL(request.url);
    const resource = url.searchParams.get("resource") || "overview";

    if (resource === "overview") {
      const [departments, members, publications, newsEvents, positions, albums, siteRow] = await Promise.all([
        query(`SELECT * FROM departments ORDER BY sort_order ASC, id ASC`),
        query(`SELECT * FROM team_members ORDER BY sort_order ASC, id ASC`),
        query(`SELECT * FROM publications ORDER BY year DESC, id DESC`),
        query(`SELECT * FROM news_events ORDER BY id DESC`),
        query(`SELECT * FROM positions ORDER BY id ASC`),
        query(`SELECT * FROM gallery_albums ORDER BY id DESC`),
        one(`SELECT value FROM site_settings WHERE key = 'site'`),
      ]);
      return json({
        departments,
        members,
        publications,
        newsEvents,
        positions,
        albums,
        site: siteRow?.value || {},
      });
    }

    const perms = RESOURCE_ROLES[resource];
    if (!perms || !perms.read.includes(user.role)) {
      return json({ error: "Access denied for this resource." }, 403);
    }

    if (resource === "site") {
      const row = await one(`SELECT value FROM site_settings WHERE key = 'site'`);
      return json({ site: row?.value || {} });
    }
    if (resource === "departments") {
      return json({ items: await query(`SELECT * FROM departments ORDER BY sort_order ASC, id ASC`) });
    }
    if (resource === "members") {
      return json({ items: await query(`SELECT * FROM team_members ORDER BY sort_order ASC, id ASC`) });
    }
    if (resource === "publications") {
      return json({ items: await query(`SELECT * FROM publications ORDER BY year DESC, id DESC`) });
    }
    if (resource === "news_events") {
      return json({ items: await query(`SELECT * FROM news_events ORDER BY id DESC`) });
    }
    if (resource === "positions") {
      return json({ items: await query(`SELECT * FROM positions ORDER BY id ASC`) });
    }
    if (resource === "gallery") {
      return json({ items: await query(`SELECT * FROM gallery_albums ORDER BY id DESC`) });
    }

    return json({ error: "Unknown resource." }, 400);
  } catch (err) {
    console.error("GET /api/content failed:", err);
    return json({ error: "Failed to load CMS content." }, 500);
  }
}

export async function POST(request) {
  try {
    await ensureDbReady();
    const { error, user } = await requireAuth(request);
    if (error) return error;

    const url = new URL(request.url);
    const resource = url.searchParams.get("resource") || "";
    const perms = RESOURCE_ROLES[resource];
    if (!perms || !perms.write.includes(user.role)) {
      return json({ error: "You do not have permission to modify this resource." }, 403);
    }

    const body = await readBody(request);
    if (!body) return json({ error: "Invalid JSON payload." }, 400);

    if (resource === "site") {
      if (user.role !== "admin") return json({ error: "Admin only." }, 403);
      const current = (await one(`SELECT value FROM site_settings WHERE key = 'site'`))?.value || {};
      const merged = { ...current, ...body };
      await query(
        `INSERT INTO site_settings (key, value, updated_at) VALUES ('site', $1::jsonb, now())
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
        [JSON.stringify(merged)]
      );
      return json({ site: merged });
    }

    if (resource === "departments") {
      if (user.role !== "admin" && body.slug !== user.department_slug) {
        return json({ error: "Leads can only update their assigned department." }, 403);
      }
      const slug = sanitizeString(body.slug, 120) || slugify(body.name);
      const row = await one(
        `INSERT INTO departments (slug, name, short_desc, description, icon, lead_name, lead_title, tags, sort_order, is_published)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10)
         ON CONFLICT (slug) DO UPDATE SET
           name = EXCLUDED.name, short_desc = EXCLUDED.short_desc, description = EXCLUDED.description,
           icon = EXCLUDED.icon, lead_name = EXCLUDED.lead_name, lead_title = EXCLUDED.lead_title,
           tags = EXCLUDED.tags, sort_order = EXCLUDED.sort_order, is_published = EXCLUDED.is_published
         RETURNING *`,
        [
          slug,
          sanitizeString(body.name, 160),
          sanitizeString(body.short_desc, 400),
          sanitizeString(body.description, 2000),
          sanitizeString(body.icon, 40) || "cpu",
          sanitizeString(body.lead_name, 160) || "To be announced",
          sanitizeString(body.lead_title, 160),
          JSON.stringify(asArray(body.tags)),
          Number(body.sort_order) || 10,
          body.is_published !== false,
        ]
      );
      return json({ item: row }, 201);
    }

    if (resource === "members") {
      const slug = sanitizeString(body.slug, 120) || `${slugify(body.name)}-${Date.now().toString().slice(-4)}`;
      const row = await one(
        `INSERT INTO team_members (
          slug, name, role_title, group_name, membership_tier, badge, affiliation,
          sub_lab, wing_name, wing_role, is_advisor, is_executive, is_academic_fellow, academic_appointment,
          is_ethics_member, ethics_role, is_hr_member, hr_role, photo_url, quote, bio,
          interests, department_slugs, links, sort_order, is_published
        ) VALUES (
          $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21::jsonb,$22::jsonb,$23::jsonb,$24::jsonb,$25,$26
        )
        ON CONFLICT (slug) DO UPDATE SET
          name = EXCLUDED.name, role_title = EXCLUDED.role_title, group_name = EXCLUDED.group_name,
          membership_tier = EXCLUDED.membership_tier, badge = EXCLUDED.badge, affiliation = EXCLUDED.affiliation,
          sub_lab = EXCLUDED.sub_lab, wing_name = EXCLUDED.wing_name, wing_role = EXCLUDED.wing_role,
          is_advisor = EXCLUDED.is_advisor, is_executive = EXCLUDED.is_executive,
          is_academic_fellow = EXCLUDED.is_academic_fellow, academic_appointment = EXCLUDED.academic_appointment,
          is_ethics_member = EXCLUDED.is_ethics_member, ethics_role = EXCLUDED.ethics_role,
          is_hr_member = EXCLUDED.is_hr_member, hr_role = EXCLUDED.hr_role, photo_url = EXCLUDED.photo_url,
          quote = EXCLUDED.quote, bio = EXCLUDED.bio, interests = EXCLUDED.interests,
          department_slugs = EXCLUDED.department_slugs, links = EXCLUDED.links, sort_order = EXCLUDED.sort_order,
          is_published = EXCLUDED.is_published
        RETURNING *`,
        [
          slug,
          sanitizeString(body.name, 160),
          sanitizeString(body.role_title, 160),
          sanitizeString(body.group_name, 120) || "General Members",
          sanitizeString(body.membership_tier, 80) || "General Member",
          sanitizeString(body.badge, 80) || sanitizeString(body.membership_tier, 80) || "Member",
          sanitizeString(body.affiliation, 200),
          sanitizeString(body.sub_lab, 120),
          sanitizeString(body.wing_name, 120),
          sanitizeString(body.wing_role, 120),
          Boolean(body.is_advisor),
          Boolean(body.is_executive),
          Boolean(body.is_academic_fellow),
          sanitizeString(body.academic_appointment, 200),
          Boolean(body.is_ethics_member),
          sanitizeString(body.ethics_role, 120),
          Boolean(body.is_hr_member),
          sanitizeString(body.hr_role, 120),
          sanitizeString(body.photo_url, 500000) || "/assets/img/team/placeholder.svg",
          sanitizeString(body.quote, 500),
          JSON.stringify(Array.isArray(body.bio) ? body.bio : [sanitizeString(body.bio, 3000)].filter(Boolean)),
          JSON.stringify(asArray(body.interests)),
          JSON.stringify(asArray(body.department_slugs)),
          JSON.stringify(typeof body.links === "object" && body.links ? body.links : {}),
          Number(body.sort_order) || 50,
          body.is_published !== false,
        ]
      );
      return json({ item: row }, 201);
    }

    if (resource === "publications") {
      const slug = sanitizeString(body.slug, 140) || `${slugify(body.title)}-${Date.now().toString().slice(-4)}`;
      // Researchers submit as 'pending'; Admin and Lead can approve immediately.
      const canApprove = user.role === "admin" || user.role === "lead";
      const approvalStatus = canApprove
        ? sanitizeString(body.approval_status, 32) || "approved"
        : "pending";

      const row = await one(
        `INSERT INTO publications (
          slug, title, pub_type, status, year, venue, authors, author_slugs,
          department_slugs, citations, doi_url, abstract, approval_status, submitted_by
        ) VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb,$9::jsonb,$10,$11,$12,$13,$14)
        ON CONFLICT (slug) DO UPDATE SET
          title = EXCLUDED.title, pub_type = EXCLUDED.pub_type, status = EXCLUDED.status,
          year = EXCLUDED.year, venue = EXCLUDED.venue, authors = EXCLUDED.authors,
          author_slugs = EXCLUDED.author_slugs, department_slugs = EXCLUDED.department_slugs,
          citations = EXCLUDED.citations, doi_url = EXCLUDED.doi_url, abstract = EXCLUDED.abstract,
          approval_status = EXCLUDED.approval_status
        RETURNING *`,
        [
          slug,
          sanitizeString(body.title, 300),
          sanitizeString(body.pub_type, 40) || "JOURNAL",
          sanitizeString(body.status, 60) || "Published online",
          Number(body.year) || new Date().getFullYear(),
          sanitizeString(body.venue, 240),
          JSON.stringify(asArray(body.authors)),
          JSON.stringify(asArray(body.author_slugs)),
          JSON.stringify(asArray(body.department_slugs)),
          Number(body.citations) || 0,
          sanitizeString(body.doi_url, 400),
          sanitizeString(body.abstract, 4000),
          approvalStatus,
          user.id,
        ]
      );
      return json({ item: row }, 201);
    }

    if (resource === "news_events") {
      const slug = sanitizeString(body.slug, 140) || `${slugify(body.title)}-${Date.now().toString().slice(-4)}`;
      const row = await one(
        `INSERT INTO news_events (
          slug, kind, category, title, summary, content, published_date,
          event_location, image_url, author_name, is_featured, is_published
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
        ON CONFLICT (slug) DO UPDATE SET
          kind = EXCLUDED.kind, category = EXCLUDED.category, title = EXCLUDED.title,
          summary = EXCLUDED.summary, content = EXCLUDED.content, published_date = EXCLUDED.published_date,
          event_location = EXCLUDED.event_location, image_url = EXCLUDED.image_url,
          author_name = EXCLUDED.author_name, is_featured = EXCLUDED.is_featured, is_published = EXCLUDED.is_published
        RETURNING *`,
        [
          slug,
          body.kind === "event" ? "event" : "news",
          sanitizeString(body.category, 60) || "Announcement",
          sanitizeString(body.title, 260),
          sanitizeString(body.summary, 600),
          sanitizeString(body.content, 5000),
          sanitizeString(body.published_date, 60) || new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
          sanitizeString(body.event_location, 200),
          sanitizeString(body.image_url, 500000) || "/assets/img/projects/placeholder.svg",
          sanitizeString(body.author_name, 120) || user.full_name,
          Boolean(body.is_featured),
          body.is_published !== false,
        ]
      );
      return json({ item: row }, 201);
    }

    if (resource === "positions") {
      const slug = sanitizeString(body.slug, 120) || `${slugify(body.title)}-${Date.now().toString().slice(-4)}`;
      const row = await one(
        `INSERT INTO positions (
          slug, title, type, membership_tier, location, department_slug,
          status, opening_date, deadline, work_arrangement, summary, responsibilities, eligibility, how_to_apply, is_published
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13::jsonb,$14,$15)
        ON CONFLICT (slug) DO UPDATE SET
          title = EXCLUDED.title, type = EXCLUDED.type, membership_tier = EXCLUDED.membership_tier,
          location = EXCLUDED.location, department_slug = EXCLUDED.department_slug, status = EXCLUDED.status,
          opening_date = EXCLUDED.opening_date, deadline = EXCLUDED.deadline, work_arrangement = EXCLUDED.work_arrangement,
          summary = EXCLUDED.summary, responsibilities = EXCLUDED.responsibilities,
          eligibility = EXCLUDED.eligibility, how_to_apply = EXCLUDED.how_to_apply, is_published = EXCLUDED.is_published
        RETURNING *`,
        [
          slug,
          sanitizeString(body.title, 200),
          sanitizeString(body.type, 100) || "General membership",
          sanitizeString(body.membership_tier, 80) || "General membership",
          sanitizeString(body.location, 120) || "Dhaka / Hybrid",
          sanitizeString(body.department_slug, 120),
          sanitizeString(body.status, 40) || "Open",
          sanitizeString(body.opening_date, 80),
          sanitizeString(body.deadline, 80),
          sanitizeString(body.work_arrangement, 120),
          sanitizeString(body.summary, 1000),
          JSON.stringify(Array.isArray(body.responsibilities) ? body.responsibilities : asArray(body.responsibilities)),
          JSON.stringify(Array.isArray(body.eligibility) ? body.eligibility : asArray(body.eligibility)),
          sanitizeString(body.how_to_apply, 1000),
          body.is_published !== false,
        ]
      );
      return json({ item: row }, 201);
    }

    if (resource === "gallery") {
      const slug = sanitizeString(body.slug, 120) || `${slugify(body.title)}-${Date.now().toString().slice(-4)}`;
      const row = await one(
        `INSERT INTO gallery_albums (slug, title, category, album_date, description, cover_url, photos, is_published)
         VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8)
         ON CONFLICT (slug) DO UPDATE SET
           title = EXCLUDED.title, category = EXCLUDED.category, album_date = EXCLUDED.album_date,
           description = EXCLUDED.description, cover_url = EXCLUDED.cover_url, photos = EXCLUDED.photos,
           is_published = EXCLUDED.is_published
         RETURNING *`,
        [
          slug,
          sanitizeString(body.title, 200),
          sanitizeString(body.category, 80) || "Lab Life",
          sanitizeString(body.album_date, 60),
          sanitizeString(body.description, 1500),
          sanitizeString(body.cover_url, 500000) || "/assets/img/hero.svg",
          JSON.stringify(Array.isArray(body.photos) ? body.photos : []),
          body.is_published !== false,
        ]
      );
      return json({ item: row }, 201);
    }

    return json({ error: "Unsupported resource." }, 400);
  } catch (err) {
    console.error("POST /api/content failed:", err);
    return json({ error: "Failed to save content." }, 500);
  }
}

export async function PATCH(request) {
  try {
    await ensureDbReady();
    const { error, user } = await requireAuth(request, ["admin", "lead"]);
    if (error) return error;

    const url = new URL(request.url);
    const resource = url.searchParams.get("resource") || "";
    const body = await readBody(request);
    if (!body || !body.id) return json({ error: "Item ID is required." }, 400);

    if (resource === "publications") {
      const status = sanitizeString(body.approval_status, 32);
      if (!["approved", "pending", "rejected"].includes(status)) {
        return json({ error: "Invalid approval status." }, 400);
      }
      const updated = await one(
        `UPDATE publications SET approval_status = $1 WHERE id = $2 RETURNING *`,
        [status, Number(body.id)]
      );
      return json({ item: updated });
    }

    return json({ error: "Unsupported patch resource." }, 400);
  } catch (err) {
    console.error("PATCH /api/content failed:", err);
    return json({ error: "Failed to update content." }, 500);
  }
}

export async function DELETE(request) {
  try {
    await ensureDbReady();
    const { error, user } = await requireAuth(request, ["admin", "hr", "lead"]);
    if (error) return error;

    const url = new URL(request.url);
    const resource = url.searchParams.get("resource") || "";
    const id = Number(url.searchParams.get("id"));
    if (!id) return json({ error: "Item ID is required." }, 400);

    const tableMap = {
      departments: { table: "departments", roles: ["admin"] },
      members: { table: "team_members", roles: ["admin", "hr"] },
      publications: { table: "publications", roles: ["admin", "lead"] },
      news_events: { table: "news_events", roles: ["admin", "hr", "lead"] },
      positions: { table: "positions", roles: ["admin", "hr"] },
      gallery: { table: "gallery_albums", roles: ["admin", "hr", "lead"] },
    };

    const target = tableMap[resource];
    if (!target || !target.roles.includes(user.role)) {
      return json({ error: "You do not have permission to delete from this resource." }, 403);
    }

    await query(`DELETE FROM ${target.table} WHERE id = $1`, [id]);
    return json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/content failed:", err);
    return json({ error: "Failed to delete item." }, 500);
  }
}

import { query, one } from "./db.js";
import { applySchema } from "./schema.js";
import { hashPassword } from "./auth.js";
import {
  SEED_PASSWORD_DEFAULT,
  seedSiteSettings,
  seedDepartments,
  seedTeamMembers,
  seedPublications,
  seedNewsEvents,
  seedPositions,
  seedGalleryAlbums,
  seedUsers,
  seedApplications,
  seedContacts,
  seedTasks,
  seedLogs,
  seedAnnouncements,
} from "./seedData.js";

let _initPromise = null;

async function runSeedIfNeeded() {
  await applySchema();

  const existingSite = await one(`SELECT key FROM site_settings WHERE key = 'site'`);
  if (!existingSite) {
    await query(
      `INSERT INTO site_settings (key, value) VALUES ('site', $1::jsonb) ON CONFLICT (key) DO NOTHING`,
      [JSON.stringify(seedSiteSettings.site)]
    );
  }

  const deptCount = await one(`SELECT COUNT(*)::int AS cnt FROM departments`);
  if ((deptCount?.cnt || 0) === 0) {
    for (const d of seedDepartments) {
      await query(
        `INSERT INTO departments (slug, name, short_desc, description, icon, lead_name, lead_title, tags, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9) ON CONFLICT (slug) DO NOTHING`,
        [d.slug, d.name, d.short_desc, d.description, d.icon, d.lead_name, d.lead_title, JSON.stringify(d.tags), d.sort_order]
      );
    }
  }

  const memberCount = await one(`SELECT COUNT(*)::int AS cnt FROM team_members`);
  if ((memberCount?.cnt || 0) === 0) {
    for (const m of seedTeamMembers) {
      await query(
        `INSERT INTO team_members (
          slug, name, role_title, group_name, membership_tier, badge, affiliation,
          sub_lab, wing_name, wing_role, is_advisor, is_academic_fellow, academic_appointment,
          is_ethics_member, ethics_role, is_hr_member, hr_role, photo_url, quote, bio,
          interests, department_slugs, links, sort_order
        ) VALUES (
          $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20::jsonb,$21::jsonb,$22::jsonb,$23::jsonb,$24
        ) ON CONFLICT (slug) DO NOTHING`,
        [
          m.slug, m.name, m.role_title, m.group_name, m.membership_tier, m.badge,
          m.affiliation, m.sub_lab, m.wing_name, m.wing_role, Boolean(m.is_advisor),
          Boolean(m.is_academic_fellow), m.academic_appointment || "",
          Boolean(m.is_ethics_member), m.ethics_role, Boolean(m.is_hr_member), m.hr_role,
          m.photo_url, m.quote, JSON.stringify(m.bio), JSON.stringify(m.interests),
          JSON.stringify(m.department_slugs), JSON.stringify(m.links), m.sort_order,
        ]
      );
    }
  }

  const pubCount = await one(`SELECT COUNT(*)::int AS cnt FROM publications`);
  if ((pubCount?.cnt || 0) === 0) {
    for (const p of seedPublications) {
      await query(
        `INSERT INTO publications (
          slug, title, pub_type, status, year, venue, authors, author_slugs,
          department_slugs, citations, doi_url, abstract, approval_status
        ) VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb,$9::jsonb,$10,$11,$12,'approved')
        ON CONFLICT (slug) DO NOTHING`,
        [
          p.slug, p.title, p.pub_type, p.status, p.year, p.venue,
          JSON.stringify(p.authors), JSON.stringify(p.author_slugs),
          JSON.stringify(p.department_slugs), p.citations, p.doi_url, p.abstract,
        ]
      );
    }
  }

  const newsCount = await one(`SELECT COUNT(*)::int AS cnt FROM news_events`);
  if ((newsCount?.cnt || 0) === 0) {
    for (const n of seedNewsEvents) {
      await query(
        `INSERT INTO news_events (
          slug, kind, category, title, summary, content, published_date,
          event_location, image_url, author_name, is_featured
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
        ON CONFLICT (slug) DO NOTHING`,
        [
          n.slug, n.kind, n.category, n.title, n.summary, n.content,
          n.published_date, n.event_location, n.image_url, n.author_name, n.is_featured,
        ]
      );
    }
  }

  const posCount = await one(`SELECT COUNT(*)::int AS cnt FROM positions`);
  if ((posCount?.cnt || 0) === 0) {
    for (const pos of seedPositions) {
      await query(
        `INSERT INTO positions (
          slug, title, type, membership_tier, location, department_slug,
          status, summary, responsibilities, eligibility, how_to_apply
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10::jsonb,$11)
        ON CONFLICT (slug) DO NOTHING`,
        [
          pos.slug, pos.title, pos.type, pos.membership_tier, pos.location,
          pos.department_slug, pos.status, pos.summary,
          JSON.stringify(pos.responsibilities), JSON.stringify(pos.eligibility), pos.how_to_apply,
        ]
      );
    }
  }

  const albumCount = await one(`SELECT COUNT(*)::int AS cnt FROM gallery_albums`);
  if ((albumCount?.cnt || 0) === 0) {
    for (const a of seedGalleryAlbums) {
      await query(
        `INSERT INTO gallery_albums (slug, title, category, album_date, description, cover_url, photos)
         VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb) ON CONFLICT (slug) DO NOTHING`,
        [a.slug, a.title, a.category, a.album_date, a.description, a.cover_url, JSON.stringify(a.photos)]
      );
    }
  }

  const userCount = await one(`SELECT COUNT(*)::int AS cnt FROM users`);
  if ((userCount?.cnt || 0) === 0) {
    const defaultHash = hashPassword(SEED_PASSWORD_DEFAULT);
    const createdByEmail = {};
    for (const u of seedUsers) {
      const inserted = await one(
        `INSERT INTO users (email, password_hash, full_name, role, member_slug, department_slug, wing_name, membership_tier, is_active)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true)
         ON CONFLICT (email) DO UPDATE SET role = EXCLUDED.role
         RETURNING id, email`,
        [u.email, defaultHash, u.full_name, u.role, u.member_slug, u.department_slug, u.wing_name, u.membership_tier]
      );
      if (inserted) createdByEmail[inserted.email] = inserted.id;
    }

    const adminId = createdByEmail["admin@cognexa.org"] || null;
    for (const app of seedApplications) {
      await query(
        `INSERT INTO applications (
          position_slug, position_title, full_name, email, phone, current_location,
          university, education, qualification, orcid, linkedin_url, portfolio_url,
          preferred_team, department_slugs, skills, experience, cover_letter,
          availability, compensation, status, reviewer_notes
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::jsonb,$15,$16,$17,$18,$19,$20,$21)`,
        [
          app.position_slug, app.position_title, app.full_name, app.email, app.phone,
          app.current_location, app.university, app.education, app.qualification,
          app.orcid, app.linkedin_url, app.portfolio_url, app.preferred_team,
          JSON.stringify(app.department_slugs), app.skills, app.experience,
          app.cover_letter, app.availability, app.compensation, app.status, app.reviewer_notes,
        ]
      );
    }

    for (const c of seedContacts) {
      await query(
        `INSERT INTO contact_messages (name, email, organization, subject, message, status)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [c.name, c.email, c.organization, c.subject, c.message, c.status]
      );
    }

    const roleToUserId = {
      admin: createdByEmail["admin@cognexa.org"],
      hr: createdByEmail["hr@cognexa.org"],
      lead: createdByEmail["lead@cognexa.org"],
      researcher: createdByEmail["researcher@cognexa.org"],
      intern: createdByEmail["intern@cognexa.org"],
    };

    for (const t of seedTasks) {
      await query(
        `INSERT INTO workspace_tasks (title, description, assigned_to_user_id, assigned_role, department_slug, wing_name, priority, status, due_date, created_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [
          t.title, t.description, roleToUserId[t.assigned_role] || null,
          t.assigned_role, t.department_slug, t.wing_name, t.priority,
          t.status, t.due_date, adminId,
        ]
      );
    }

    for (const l of seedLogs) {
      const uid = createdByEmail[l.email];
      if (!uid) continue;
      await query(
        `INSERT INTO workspace_logs (user_id, log_type, title, content, department_slug, review_status, lead_feedback)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [uid, l.log_type, l.title, l.content, l.department_slug, l.review_status, l.lead_feedback]
      );
    }

    for (const ann of seedAnnouncements) {
      await query(
        `INSERT INTO workspace_announcements (title, body, audience_role, department_slug, author_id, author_name)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [ann.title, ann.body, ann.audience_role, ann.department_slug, adminId, ann.author_name]
      );
    }
  }
}

export async function ensureDbReady() {
  if (!_initPromise) {
    _initPromise = runSeedIfNeeded().catch((err) => {
      _initPromise = null;
      throw err;
    });
  }
  return _initPromise;
}

import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import { query } from "../server/db.js";
import { applySchema } from "../server/schema.js";
import { hashPassword } from "../server/auth.js";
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
  seedTasks,
  seedAnnouncements,
} from "../server/seedData.js";

async function main() {
  await applySchema();

  // 1. Update site settings with full CIKI + Cognexa metadata
  await query(
    `INSERT INTO site_settings (key, value, updated_at) VALUES ('site', $1::jsonb, now())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
    [JSON.stringify(seedSiteSettings.site)]
  );

  // 2. Replace departments with exact 7 CIKI departments
  await query(`DELETE FROM departments`);
  for (const d of seedDepartments) {
    await query(
      `INSERT INTO departments (slug, name, short_desc, description, icon, lead_name, lead_title, tags, sort_order, is_published)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,true)`,
      [d.slug, d.name, d.short_desc, d.description, d.icon, d.lead_name, d.lead_title, JSON.stringify(d.tags), d.sort_order]
    );
  }

  // 3. Replace team_members with all 32 CIKI members + advisors
  await query(`DELETE FROM team_members`);
  for (const m of seedTeamMembers) {
    await query(
      `INSERT INTO team_members (
        slug, name, role_title, group_name, membership_tier, badge, affiliation,
        sub_lab, wing_name, wing_role, is_advisor, is_ethics_member, ethics_role,
        is_hr_member, hr_role, photo_url, quote, bio, interests, department_slugs, links, sort_order, is_published
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18::jsonb,$19::jsonb,$20::jsonb,$21::jsonb,$22,true
      )`,
      [
        m.slug, m.name, m.role_title, m.group_name, m.membership_tier, m.badge,
        m.affiliation, m.sub_lab, m.wing_name, m.wing_role, m.is_advisor,
        m.is_ethics_member, m.ethics_role, m.is_hr_member, m.hr_role, m.photo_url,
        m.quote, JSON.stringify(m.bio), JSON.stringify(m.interests),
        JSON.stringify(m.department_slugs), JSON.stringify(m.links), m.sort_order,
      ]
    );
  }

  // 4. Replace publications with the 3 exact CIKI publications
  await query(`DELETE FROM publications`);
  for (const p of seedPublications) {
    await query(
      `INSERT INTO publications (
        slug, title, pub_type, status, year, venue, authors, author_slugs,
        department_slugs, citations, doi_url, abstract, approval_status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb,$9::jsonb,$10,$11,$12,'approved')`,
      [
        p.slug, p.title, p.pub_type, p.status, p.year, p.venue,
        JSON.stringify(p.authors), JSON.stringify(p.author_slugs),
        JSON.stringify(p.department_slugs), p.citations, p.doi_url, p.abstract,
      ]
    );
  }

  // 5. Replace news_events, positions, gallery_albums
  await query(`DELETE FROM news_events`);
  for (const n of seedNewsEvents) {
    await query(
      `INSERT INTO news_events (
        slug, kind, category, title, summary, content, published_date,
        event_location, image_url, author_name, is_featured, is_published
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,true)`,
      [n.slug, n.kind, n.category, n.title, n.summary, n.content, n.published_date, n.event_location, n.image_url, n.author_name, n.is_featured]
    );
  }

  await query(`DELETE FROM positions`);
  for (const pos of seedPositions) {
    await query(
      `INSERT INTO positions (
        slug, title, type, membership_tier, location, department_slug,
        status, opening_date, deadline, work_arrangement, summary, responsibilities, eligibility, how_to_apply, is_published
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13::jsonb,$14,true)`,
      [
        pos.slug, pos.title, pos.type, pos.membership_tier, pos.location, pos.department_slug,
        pos.status, pos.opening_date || "", pos.deadline || "", pos.work_arrangement || "",
        pos.summary, JSON.stringify(pos.responsibilities), JSON.stringify(pos.eligibility), pos.how_to_apply,
      ]
    );
  }

  await query(`DELETE FROM gallery_albums`);
  for (const a of seedGalleryAlbums) {
    await query(
      `INSERT INTO gallery_albums (slug, title, category, album_date, description, cover_url, photos, is_published)
       VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,true)`,
      [a.slug, a.title, a.category, a.album_date, a.description, a.cover_url, JSON.stringify(a.photos)]
    );
  }

  // 6. Sync the 5 seeded portal accounts' profile/department links while preserving any custom passwords/extra users
  const defaultHash = hashPassword(SEED_PASSWORD_DEFAULT);
  for (const u of seedUsers) {
    await query(
      `INSERT INTO users (email, password_hash, full_name, role, member_slug, department_slug, wing_name, membership_tier, is_active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true)
       ON CONFLICT (email) DO UPDATE SET
         full_name = EXCLUDED.full_name,
         role = EXCLUDED.role,
         member_slug = EXCLUDED.member_slug,
         department_slug = EXCLUDED.department_slug,
         wing_name = EXCLUDED.wing_name,
         membership_tier = EXCLUDED.membership_tier`,
      [u.email, defaultHash, u.full_name, u.role, u.member_slug, u.department_slug, u.wing_name, u.membership_tier]
    );
  }

  // Refresh sample tasks/announcements for CIKI departments
  await query(`DELETE FROM workspace_tasks`);
  for (const t of seedTasks) {
    const targetUser = await query(`SELECT id FROM users WHERE role = $1 LIMIT 1`, [t.assigned_role]);
    await query(
      `INSERT INTO workspace_tasks (title, description, assigned_to_user_id, assigned_role, department_slug, wing_name, priority, status, due_date)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [t.title, t.description, targetUser[0]?.id || null, t.assigned_role, t.department_slug, t.wing_name, t.priority, t.status, t.due_date]
    );
  }

  await query(`DELETE FROM workspace_announcements`);
  for (const ann of seedAnnouncements) {
    await query(
      `INSERT INTO workspace_announcements (title, body, audience_role, department_slug, author_name)
       VALUES ($1,$2,$3,$4,$5)`,
      [ann.title, ann.body, ann.audience_role, ann.department_slug, ann.author_name]
    );
  }

  console.log("CIKI Lab complete dataset synced to Neon DB successfully!");
}

main().catch((err) => {
  console.error("Sync failed:", err);
  process.exit(1);
});

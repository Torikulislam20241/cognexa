import { ensureDbReady } from "../server/ensureDb.js";
import { one, query } from "../server/db.js";
import { json } from "../server/auth.js";
import { asArray, readBody, sanitizeString } from "../server/helpers.js";

export async function GET() {
  try {
    await ensureDbReady();

    const [
      siteRow,
      departments,
      members,
      publications,
      newsEvents,
      positions,
      albums,
    ] = await Promise.all([
      one(`SELECT value FROM site_settings WHERE key = 'site'`),
      query(
        `SELECT id, slug, name, short_desc, description, icon, lead_name, lead_title, tags, sort_order
         FROM departments WHERE is_published = true ORDER BY sort_order ASC, id ASC`
      ),
      query(
        `SELECT id, slug, name, role_title, group_name, membership_tier, badge, affiliation,
                sub_lab, wing_name, wing_role, is_advisor, is_executive, is_academic_fellow, academic_appointment,
                is_ethics_member, ethics_role, is_hr_member, hr_role, photo_url, quote, bio,
                interests, department_slugs, links, sort_order
         FROM team_members WHERE is_published = true ORDER BY sort_order ASC, id ASC`
      ),
      query(
        `SELECT id, slug, title, pub_type, status, year, venue, authors, author_slugs,
                department_slugs, citations, doi_url, abstract, created_at
         FROM publications WHERE approval_status = 'approved' ORDER BY year DESC, citations DESC, id DESC`
      ),
      query(
        `SELECT id, slug, kind, category, title, summary, content, published_date,
                event_location, image_url, author_name, is_featured
         FROM news_events WHERE is_published = true ORDER BY id DESC`
      ),
      query(
        `SELECT id, slug, title, type, membership_tier, location, department_slug, status,
                opening_date, deadline, work_arrangement, summary, responsibilities, eligibility, how_to_apply
         FROM positions WHERE is_published = true ORDER BY id ASC`
      ),
      query(
        `SELECT id, slug, title, category, album_date, description, cover_url, photos
         FROM gallery_albums WHERE is_published = true ORDER BY id DESC`
      ),
    ]);

    const site = siteRow?.value || {};
    const totalCitations = publications.reduce((acc, p) => acc + (Number(p.citations) || 0), 0);
    const years = publications.map((p) => Number(p.year)).filter(Boolean);
    const minYear = years.length ? Math.min(...years) : 2023;
    const maxYear = years.length ? Math.max(...years) : new Date().getFullYear();

    return json({
      site,
      departments,
      members,
      publications,
      newsEvents,
      positions,
      albums,
      stats: {
        totalPublications: publications.length,
        totalCitations,
        totalResearchers: members.length,
        totalDepartments: departments.length,
        openPositions: positions.filter((p) => p.status === "Open").length,
        yearsActive: Math.max(1, maxYear - minYear + 1),
        latestYear: maxYear,
      },
    });
  } catch (err) {
    console.error("GET /api/public failed:", err);
    return json({ error: "Failed to load public site data." }, 500);
  }
}

export async function POST(request) {
  try {
    await ensureDbReady();
    const url = new URL(request.url);
    const action = url.searchParams.get("action") || "";
    const body = await readBody(request);
    if (!body) return json({ error: "Invalid JSON payload." }, 400);

    if (action === "apply") {
      const fullName = sanitizeString(body.full_name, 160);
      const email = sanitizeString(body.email, 180).toLowerCase();
      if (!fullName || !email || !email.includes("@")) {
        return json({ error: "Valid full name and email are required." }, 400);
      }
      if (!body.consent_accepted) {
        return json({ error: "Please accept the data processing consent checkbox." }, 400);
      }

      const positionSlug = sanitizeString(body.position_slug, 120);
      const positionTitle = sanitizeString(body.position_title, 200);
      if (positionSlug) {
        const matchedPos = await one(
          `SELECT status, title FROM positions WHERE slug = $1 AND is_published = true`,
          [positionSlug]
        );
        if (matchedPos && matchedPos.status !== "Open") {
          return json(
            { error: `Position "${matchedPos.title}" is currently ${matchedPos.status} and is not accepting applications.` },
            400
          );
        }
      }

      if (body.avatar_data && String(body.avatar_data).length > 460_000) {
        return json({ error: "Profile photo exceeds the 300 KB upload limit." }, 400);
      }
      if (body.cv_data && String(body.cv_data).length > 1_550_000) {
        return json({ error: "CV / Resume file exceeds the 1 MB upload limit." }, 400);
      }

      const avatarData = sanitizeString(body.avatar_data, 460_000);
      const cvData = sanitizeString(body.cv_data, 1_550_000);

      const inserted = await one(
        `INSERT INTO applications (
          position_slug, position_title, full_name, email, phone, current_location,
          university, education, qualification, orcid, linkedin_url, portfolio_url,
          preferred_team, department_slugs, skills, experience, cover_letter,
          availability, compensation, avatar_name, avatar_data, cv_name, cv_data,
          consent_accepted, status
        ) VALUES (
          $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::jsonb,$15,$16,$17,$18,$19,$20,$21,$22,$23,true,'New'
        ) RETURNING id, created_at`,
        [
          positionSlug,
          positionTitle,
          fullName,
          email,
          sanitizeString(body.phone, 60),
          sanitizeString(body.current_location, 180),
          sanitizeString(body.university, 220),
          sanitizeString(body.education, 220),
          sanitizeString(body.qualification, 300),
          sanitizeString(body.orcid, 80),
          sanitizeString(body.linkedin_url, 300),
          sanitizeString(body.portfolio_url, 300),
          sanitizeString(body.preferred_team, 180),
          JSON.stringify(asArray(body.department_slugs)),
          sanitizeString(body.skills, 600),
          sanitizeString(body.experience, 3000),
          sanitizeString(body.cover_letter, 4000),
          sanitizeString(body.availability, 120),
          sanitizeString(body.compensation, 160),
          sanitizeString(body.avatar_name, 160),
          avatarData,
          sanitizeString(body.cv_name, 160),
          cvData,
        ]
      );

      return json(
        {
          ok: true,
          id: inserted.id,
          message:
            "Application submitted! Our HR & Lab Leads review candidates bi-weekly. If accepted, an administrator will provision your CIKI Lab Portal credentials.",
        },
        201
      );
    }

    if (action === "contact") {
      const name = sanitizeString(body.name, 160);
      const email = sanitizeString(body.email, 180);
      const subject = sanitizeString(body.subject, 180) || "General Inquiry";
      const message = sanitizeString(body.message, 4000);
      if (!name || !email || !message) {
        return json({ error: "Name, email, and message are required." }, 400);
      }
      const inserted = await one(
        `INSERT INTO contact_messages (name, email, organization, subject, message, status)
         VALUES ($1,$2,$3,$4,$5,'Unread') RETURNING id`,
        [name, email, sanitizeString(body.organization, 200), subject, message]
      );
      return json(
        {
          ok: true,
          id: inserted.id,
          message: "Message sent! Our team will respond via email shortly.",
        },
        201
      );
    }

    if (action === "chat") {
      const question = sanitizeString(body.question, 400).toLowerCase();
      const [depts, pubs, pos, siteRow] = await Promise.all([
        query(`SELECT name FROM departments WHERE is_published = true ORDER BY sort_order ASC`),
        query(`SELECT title, year, citations FROM publications WHERE approval_status = 'approved' ORDER BY citations DESC LIMIT 3`),
        query(`SELECT title FROM positions WHERE is_published = true AND status = 'Open'`),
        one(`SELECT value FROM site_settings WHERE key = 'site'`),
      ]);
      const site = siteRow?.value || {};
      let reply = `CIKI Lab (${site.fullName || "Center for Intelligence, Knowledge and Innovation"}) conducts research across ${depts.length} departments including ${depts.slice(0, 4).map((d) => d.name).join(", ")}. Explore our publications, team profiles, or contact us at ${site.email || "info@cikilab.org"}.`;

      if (question.includes("research") || question.includes("area") || question.includes("department")) {
        reply = `CIKI Lab currently operates ${depts.length} specialized research departments: ${depts.map((d) => d.name).join("; ")}. Visit the Research & Departments directory to explore each area and its outputs.`;
      } else if (question.includes("join") || question.includes("apply") || question.includes("account") || question.includes("register")) {
        reply = `We currently list ${pos.length} open track(s) (${pos.map((p) => p.title).join(", ") || "see Join CIKI Lab"}). Review our 5 Membership Structure grades and apply on Join CIKI Lab! Note: Portal accounts cannot be self-registered—once accepted, an administrator creates your account with your role, email, and password.`;
      } else if (question.includes("lead") || question.includes("pi") || question.includes("advisor") || question.includes("who")) {
        reply = `CIKI Lab brings together 25 community researchers and 7 international advisory board members across IUBAT, Albukhary International University, Woosong University, SUNY Albany, Kyushu University, and more.`;
      } else if (question.includes("news") || question.includes("event") || question.includes("paper") || question.includes("pub")) {
        reply = `Featured published work includes "${pubs[0]?.title}" (${pubs[0]?.citations || 0} citations). Visit Publications for abstracts, DOI links, and departmental research.`;
      } else if (question.includes("contact") || question.includes("email") || question.includes("phone") || question.includes("address")) {
        reply = `Reach CIKI Lab at ${site.email || "info@cikilab.org"} or ${site.phone || "01332828660"}. Location: ${(site.address || []).join(", ")}.`;
      }
      return json({ reply });
    }

    return json({ error: "Unsupported public action." }, 400);
  } catch (err) {
    console.error("POST /api/public failed:", err);
    return json({ error: "Request failed." }, 500);
  }
}

import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();
import { ensureDbReady } from "../server/ensureDb.js";
import { one } from "../server/db.js";

async function main() {
  await ensureDbReady();
  const counts = await Promise.all([
    one("SELECT COUNT(*)::int AS c FROM departments"),
    one("SELECT COUNT(*)::int AS c FROM team_members"),
    one("SELECT COUNT(*)::int AS c FROM publications"),
    one("SELECT COUNT(*)::int AS c FROM news_events"),
    one("SELECT COUNT(*)::int AS c FROM positions"),
    one("SELECT COUNT(*)::int AS c FROM gallery_albums"),
    one("SELECT COUNT(*)::int AS c FROM users"),
    one("SELECT COUNT(*)::int AS c FROM applications"),
    one("SELECT COUNT(*)::int AS c FROM contact_messages"),
    one("SELECT COUNT(*)::int AS c FROM workspace_tasks"),
  ]);
  console.log("Seed verified:", {
    departments: counts[0].c,
    team_members: counts[1].c,
    publications: counts[2].c,
    news_events: counts[3].c,
    positions: counts[4].c,
    gallery_albums: counts[5].c,
    users: counts[6].c,
    applications: counts[7].c,
    contacts: counts[8].c,
    tasks: counts[9].c,
  });
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});

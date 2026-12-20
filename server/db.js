import { neon } from "@neondatabase/serverless";

let _sql = null;

/**
 * Lazily initializes the Neon serverless SQL client so importing this module
 * at build time never fails if DATABASE_URL is only present at runtime.
 */
export function getSql() {
  if (!_sql) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error("DATABASE_URL environment variable is not configured.");
    }
    _sql = neon(url);
  }
  return _sql;
}

export async function query(text, params = []) {
  const sql = getSql();
  return sql.query(text, params);
}

export async function one(text, params = []) {
  const rows = await query(text, params);
  return rows[0] || null;
}

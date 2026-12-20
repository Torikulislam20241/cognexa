import crypto from "node:crypto";
import { one } from "./db.js";

export const ROLES = ["admin", "hr", "lead", "researcher", "intern"];

export const ROLE_META = {
  admin: {
    label: "Admin / Principal Investigator",
    shortLabel: "Admin / PI",
    badge: "Executive Admin",
    accent: "teal",
  },
  hr: {
    label: "HR / Operations Manager",
    shortLabel: "HR & Ops",
    badge: "Operations & HR",
    accent: "emerald",
  },
  lead: {
    label: "Lab / Wing Lead",
    shortLabel: "Lab Lead",
    badge: "Department Lead",
    accent: "cyan",
  },
  researcher: {
    label: "Researcher",
    shortLabel: "Researcher",
    badge: "Research Staff",
    accent: "sky",
  },
  intern: {
    label: "Intern / Trainee",
    shortLabel: "Intern",
    badge: "Trainee",
    accent: "mint",
  },
};

const COOKIE_NAME = "cognexa_session";
const SESSION_TTL_SEC = 60 * 60 * 24 * 7; // 7 days

function getAuthSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("AUTH_SECRET environment variable is not configured.");
  }
  return secret;
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const expected = Buffer.from(keyHex, "hex");
  const actual = crypto.scryptSync(String(password), salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function signPayload(payloadB64) {
  return crypto
    .createHmac("sha256", getAuthSecret())
    .update(payloadB64)
    .digest("base64url");
}

export function createSessionToken(user) {
  const payload = {
    uid: user.id,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SEC,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  const expectedSig = signPayload(payloadB64);
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const data = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
    if (!data?.uid || !data?.exp || data.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

export function parseCookies(request) {
  const header = request.headers.get("cookie") || "";
  const out = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        out[key] = val;
      }
    }
  }
  return out;
}

export function buildSessionCookie(token, request) {
  const url = new URL(request.url);
  const isSecure = url.protocol === "https:" || process.env.VERCEL_ENV === "production";
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${SESSION_TTL_SEC}`,
  ];
  if (isSecure) parts.push("Secure");
  return parts.join("; ");
}

export function buildClearSessionCookie(request) {
  const url = new URL(request.url);
  const isSecure = url.protocol === "https:" || process.env.VERCEL_ENV === "production";
  const parts = [
    `${COOKIE_NAME}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=0",
  ];
  if (isSecure) parts.push("Secure");
  return parts.join("; ");
}

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      "CDN-Cache-Control": "no-store",
      "Vercel-CDN-Cache-Control": "no-store",
      Pragma: "no-cache",
      ...headers,
    },
  });
}

export async function getSessionUser(request) {
  const cookies = parseCookies(request);
  const token = cookies[COOKIE_NAME];
  const decoded = verifySessionToken(token);
  if (!decoded) return null;

  const user = await one(
    `SELECT id, email, full_name, role, member_slug, department_slug, wing_name, membership_tier, is_active, last_login_at, created_at
     FROM users
     WHERE id = $1`,
    [decoded.uid]
  );
  if (!user || !user.is_active) return null;
  return user;
}

export async function requireAuth(request, allowedRoles = null) {
  const user = await getSessionUser(request);
  if (!user) {
    return { error: json({ error: "Authentication required." }, 401), user: null };
  }
  if (Array.isArray(allowedRoles) && !allowedRoles.includes(user.role)) {
    return {
      error: json({ error: "You do not have permission for this action." }, 403),
      user: null,
    };
  }
  return { error: null, user };
}

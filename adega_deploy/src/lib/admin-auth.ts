import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "adega_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8;

export const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Adega@2026!";

function sessionSecret() {
  return process.env.ADMIN_SESSION_SECRET || process.env.DATABASE_URL || "adega-do-teu-pai-session-secret";
}

export function hashAdminPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyAdminPassword(password: string, savedHash: string | null | undefined) {
  if (!savedHash) return false;
  const [salt, encodedHash] = savedHash.split(":");
  if (!salt || !encodedHash) return false;

  try {
    const expected = Buffer.from(encodedHash, "hex");
    const actual = scryptSync(password, salt, 64);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

function signature(expiresAt: string) {
  return createHmac("sha256", sessionSecret()).update(expiresAt).digest("hex");
}

function createSessionToken() {
  const expiresAt = String(Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS);
  return `${expiresAt}.${signature(expiresAt)}`;
}

function isValidSessionToken(token: string | undefined) {
  if (!token) return false;
  const [expiresAt, providedSignature] = token.split(".");
  if (!expiresAt || !providedSignature || Number(expiresAt) <= Math.floor(Date.now() / 1000)) return false;

  const expected = Buffer.from(signature(expiresAt), "hex");
  const provided = Buffer.from(providedSignature, "hex");
  return expected.length === provided.length && timingSafeEqual(expected, provided);
}

export async function isAdminAuthenticated() {
  const cookieStore = await cookies();
  return isValidSessionToken(cookieStore.get(COOKIE_NAME)?.value);
}

export async function setAdminSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearAdminSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
}

export async function requireAdmin() {
  if (await isAdminAuthenticated()) return null;
  return Response.json({ error: "Sessão administrativa necessária." }, { status: 401 });
}

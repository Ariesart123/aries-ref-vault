import { createPrivateKey } from "node:crypto";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { cookies } from "next/headers";

export function env(name: string) {
  const v = process.env[name]?.trim();
  if (!v) throw new Error(`Missing environment variable ${name}`);
  return v;
}
export function privateKey(name: string) {
  const key = env(name).replace(/^["']|["'],?$/g, "").replace(/\\n/g, "\n");
  try { createPrivateKey(key); } catch { throw new Error(`${name} is not a valid PEM private key`); }
  return key;
}
export function adminAuth() {
  const app = getApps()[0] ?? initializeApp({ credential: cert({
    projectId: env("FIREBASE_PROJECT_ID"), clientEmail: env("FIREBASE_CLIENT_EMAIL"), privateKey: privateKey("FIREBASE_PRIVATE_KEY") }) });
  return getAuth(app);
}
export async function currentUser() {
  const cookie = (await cookies()).get("session")?.value;
  if (!cookie) return null;
  try {
    const t = await adminAuth().verifySessionCookie(cookie, true);
    return { uid: t.uid, email: t.email?.toLowerCase(), role: t.role === "admin" || t.role === "user" ? (t.role as string) : "guest" };
  } catch (e) { console.error("Session check failed:", (e as Error).message); return null; }
}
export const fail = (error: string, status: number) => Response.json({ error }, { status });
export const sameOrigin = (r: Request) => {
  try { return new URL(r.headers.get("origin")!).host === r.headers.get("host"); } catch { return false; }
};
export async function guard(r: Request, admin = false) {
  if (r.method !== "GET" && !sameOrigin(r)) return fail("Bad origin", 403);
  const u = await currentUser();
  if (!u || u.role === "guest") return fail("Sign in again", 401);
  if (admin && u.role !== "admin") return fail("Admins only", 403);
  return null;
}

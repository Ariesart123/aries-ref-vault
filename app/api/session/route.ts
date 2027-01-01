import { cookies } from "next/headers";
import { adminAuth, fail, sameOrigin } from "@/lib/server";
const hits = new Map<string, number[]>();
const maxAge = 5 * 24 * 60 * 60;
export async function POST(r: Request) {
  if (!sameOrigin(r)) return fail("Bad origin", 403);
  const ip = r.headers.get("x-forwarded-for") ?? "local";
  const recent = (hits.get(ip) ?? []).filter(t => Date.now() - t < 60_000);
  if (recent.length >= 10) return fail("Too many attempts. Wait a minute.", 429);
  hits.set(ip, [...recent, Date.now()]);
  try {
    const { idToken } = await r.json();
    const t = await adminAuth().verifyIdToken(String(idToken), true);
    if (t.firebase.sign_in_provider !== "phone") return fail("Sign in with your mobile number.", 403);
    if (t.role !== "admin" && t.role !== "user") return fail("This account has not been invited.", 403);
    if (Date.now() / 1000 - t.auth_time > 300) return fail("Sign in again", 401);
    const value = await adminAuth().createSessionCookie(idToken, { expiresIn: maxAge * 1000 });
    (await cookies()).set("session", value, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge });
    return Response.json({ ok: true });
  } catch (e) { console.error("Login failed:", (e as Error).message); return fail("Could not sign in. Check the server logs.", 500); }
}
export async function DELETE(r: Request) {
  if (!sameOrigin(r)) return fail("Bad origin", 403);
  (await cookies()).delete("session");
  return Response.json({ ok: true });
}

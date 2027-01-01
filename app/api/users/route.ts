import { adminAuth, env, fail, guard } from "@/lib/server";
export async function POST(r: Request) {
  const no = await guard(r, true); if (no) return no;
  try {
    const email = String((await r.json()).email ?? "").trim().toLowerCase();
    const a = adminAuth();
    const u = await a.getUserByEmail(email).catch(e => { if (e.code === "auth/user-not-found") return a.createUser({ email }); throw e; });
    if (u.customClaims?.role !== "admin") await a.setCustomUserClaims(u.uid, { role: "user" });
    await a.updateUser(u.uid, { disabled: false });
    return Response.json({ link: await a.generatePasswordResetLink(email, { url: `${env("NEXT_PUBLIC_SITE_URL")}/login` }) });
  } catch (e) { console.error("Invite failed:", (e as Error).message); return fail("Could not invite that email.", 400); }
}
export async function DELETE(r: Request) {
  const no = await guard(r, true); if (no) return no;
  try {
    const a = adminAuth(); const u = await a.getUser(String((await r.json()).uid));
    if (u.customClaims?.role === "admin") return fail("Admins cannot be revoked here.", 400);
    await a.setCustomUserClaims(u.uid, null); await a.updateUser(u.uid, { disabled: true }); await a.revokeRefreshTokens(u.uid);
    return Response.json({ ok: true });
  } catch (e) { console.error("Revoke failed:", (e as Error).message); return fail("Could not revoke access.", 400); }
}

import { adminAuth, fail, guard } from "@/lib/server";
export async function POST(r: Request) {
  const no = await guard(r, true); if (no) return no;
  try {
    const phone = String((await r.json()).phone ?? "").replace(/\D/g, "").slice(-10);
    if (phone.length !== 10) return fail("Enter a 10-digit mobile number.", 400);
    const phoneNumber = `+91${phone}`; const a = adminAuth();
    const u = await a.getUserByPhoneNumber(phoneNumber).catch(e => { if (e.code === "auth/user-not-found") return a.createUser({ phoneNumber }); throw e; });
    if (u.customClaims?.role !== "admin") await a.setCustomUserClaims(u.uid, { role: "user" });
    await a.updateUser(u.uid, { disabled: false });
    return Response.json({ ok: true });
  } catch (e) { console.error("Invite failed:", (e as Error).message); return fail("Could not invite that number.", 400); }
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

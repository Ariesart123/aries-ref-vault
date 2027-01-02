"use server";
import { revalidatePath } from "next/cache";
import { adminAuth, currentUser } from "@/lib/server";
import { db } from "@/lib/vaults";
async function onlyAdmin() { if ((await currentUser())?.role !== "admin") throw new Error("Admins only"); }
export async function userAction(uid: string, action: "block" | "unblock" | "grant" | "ungrant") {
  await onlyAdmin();
  const a = adminAuth(); const u = await a.getUser(uid);
  if (u.customClaims?.role === "admin") return;
  if (action === "block" || action === "unblock") await a.updateUser(uid, { disabled: action === "block" });
  else await a.setCustomUserClaims(uid, action === "grant" ? { role: "user" } : null);
  if (action === "grant" || action === "block") await db().collection("access").doc(uid).delete();
  if (action !== "grant") await a.revokeRefreshTokens(uid);
  revalidatePath("/admin");
}
export async function removeGroup(id: string) {
  await onlyAdmin();
  await db().recursiveDelete(db().collection("vaults").doc(id));
  revalidatePath("/admin");
}

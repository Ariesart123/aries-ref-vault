"use server";
import { randomInt } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { adminAuth } from "@/lib/server";
import { db, load, me } from "@/lib/vaults";
import { videoId } from "@/lib/video";

const text = (f: FormData, k: string, n = 100) => String(f.get(k) ?? "").trim().slice(0, n);
const photo = (f: FormData) => { const p = text(f, "photo", 500); return p.startsWith("https://") ? p : ""; };
async function access(id: string, ownerOnly = false) {
  const u = await me(); const { ref, vault } = await load(id);
  if (!vault || !vault.members.includes(u.email) || (ownerOnly && vault.owner !== u.email)) throw new Error("No access");
  return { u, ref, vault };
}
export async function createGroup(f: FormData) {
  const u = await me(); const name = text(f, "name", 60); if (!name) return;
  const abc = Array.from({ length: 3 }, () => String.fromCharCode(97 + randomInt(26))).join("");
  const id = `${abc}-${randomInt(1000, 10000)}-${randomInt(10, 100)}`;
  await db().collection("vaults").doc(id).create({ name, photo: photo(f), owner: u.email, members: [u.email], requests: [] });
  redirect(`/${id}`);
}
export async function requestAccess(id: string) {
  const u = await me(); const { ref, vault } = await load(id);
  if (vault && !vault.personal) await ref.update({ requests: FieldValue.arrayUnion(u.email) });
  revalidatePath(`/${id}`);
}
export async function manage(id: string, action: "add" | "remove" | "reject", email: string) {
  const { ref, vault } = await access(id, true);
  email = email.trim().toLowerCase();
  if (vault.personal || !email.includes("@") || email === vault.owner) return;
  await ref.update({ requests: FieldValue.arrayRemove(email), ...(action === "reject" ? {} : { members: action === "add" ? FieldValue.arrayUnion(email) : FieldValue.arrayRemove(email) }) });
  revalidatePath(`/${id}`);
}
export async function invite(id: string, f: FormData) { await manage(id, "add", text(f, "email", 200)); }
export async function settings(id: string, f: FormData) {
  const { ref, vault } = await access(id, true);
  await ref.update({ name: text(f, "name", 60) || vault.name, photo: photo(f) });
  revalidatePath(`/${id}`);
}
export async function deleteGroup(id: string) {
  const { ref, vault } = await access(id, true);
  if (vault.personal) return;
  await db().recursiveDelete(ref);
  redirect("/home");
}
export async function addVideos(id: string, f: FormData) {
  const { ref } = await access(id);
  const category = text(f, "category", 60) || "Other";
  const all = text(f, "urls", 5000).split(/\s+/).filter(Boolean);
  const urls = all.filter(u => videoId(u)).slice(0, 25);
  const skipped = all.filter(u => !urls.includes(u));
  await Promise.all(urls.map(async url => {
    const vid = videoId(url)!;
    const info = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}`).then(r => r.json()).catch(() => null);
    await ref.collection("videos").doc(vid).set({ title: info?.title ?? "YouTube video", url, videoId: vid, category, tags: [], description: "", added: new Date().toISOString() });
  }));
  revalidatePath(`/${id}`);
  return { added: urls.length, skipped };
}
export async function removeVideo(id: string, vid: string) {
  const { ref } = await access(id, true);
  await ref.collection("videos").doc(vid).delete();
  revalidatePath(`/${id}`);
}
export async function requestMain() {
  const u = await me();
  await db().collection("access").doc(u.uid).set({ email: u.email, at: new Date().toISOString() });
  revalidatePath("/home");
}
export async function deleteAccount() {
  const u = await me();
  if (u.role === "admin") return "The admin account cannot be deleted here.";
  const vaults = db().collection("vaults");
  if ((await vaults.where("owner", "==", u.email).get()).docs.some(d => !d.data().personal)) return "Delete the groups you own first.";
  await db().recursiveDelete(vaults.doc(`me-${u.uid}`));
  for (const field of ["members", "requests"]) {
    const found = await vaults.where(field, "array-contains", u.email).get();
    await Promise.all(found.docs.map(d => d.ref.update({ [field]: FieldValue.arrayRemove(u.email) })));
  }
  await db().collection("access").doc(u.uid).delete();
  await adminAuth().deleteUser(u.uid);
  (await cookies()).delete("session");
  redirect("/login");
}

import { redirect } from "next/navigation";
import Admin from "@/components/Admin";
import { adminAuth, currentUser } from "@/lib/server";
import { listRefs } from "@/lib/sheets";
export default async function Page() {
  const u = await currentUser(); if (!u) redirect("/login"); if (u.role !== "admin") redirect("/");
  const [{ users }, refs] = await Promise.all([adminAuth().listUsers(1000), listRefs()]);
  return <Admin refs={refs} users={users.map(x => ({ uid: x.uid, email: x.phoneNumber ?? x.email ?? "", status: x.disabled ? "revoked" : String(x.customClaims?.role ?? "not invited") }))} />;
}

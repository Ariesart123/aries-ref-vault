import { redirect } from "next/navigation";
import "@/app/vault.css";
import Admin from "@/components/Admin";
import Tabs from "@/components/Tabs";
import { adminAuth, currentUser } from "@/lib/server";
import { db, type Vault } from "@/lib/vaults";
export default async function Page() {
  const u = await currentUser(); if (!u) redirect("/login"); if (u.role !== "admin") redirect("/home");
  const [{ users }, snap, asked] = await Promise.all([adminAuth().listUsers(1000), db().collection("vaults").get(), db().collection("access").get()]);
  const wants = new Set(asked.docs.map(d => d.id));
  const groups = snap.docs.map(d => ({ id: d.id, ...(d.data() as Vault) })).filter(g => !g.personal);
  return <div className="app solo"><main className="main"><Tabs main />
    <Admin users={users.map(x => ({ uid: x.uid, email: x.email ?? x.phoneNumber ?? "", blocked: x.disabled, wants: wants.has(x.uid), role: String(x.customClaims?.role ?? "") }))}
      groups={groups.map(g => ({ id: g.id, name: g.name, owner: g.owner, members: g.members.length }))} />
  </main></div>;
}

export const metadata = { title: "Site control" };

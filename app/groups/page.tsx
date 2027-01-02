import { redirect } from "next/navigation";
import "@/app/vault.css";
import Tabs from "@/components/Tabs";
import { currentUser } from "@/lib/server";
import { db, type Vault } from "@/lib/vaults";
import { createGroup } from "./actions";
export default async function Page() {
  const u = await currentUser(); if (!u?.email) redirect("/login?next=/groups");
  const docs = (await db().collection("vaults").where("members", "array-contains", u.email).get()).docs;
  return <div className="app solo"><main className="main"><Tabs main={u.role !== "guest"} /><h1 className="heading">Your groups</h1>
    <form action={createGroup} className="inline"><input className="field" name="name" placeholder="New group name" required /><input className="field" name="photo" type="url" placeholder="Photo link (https)" /><button className="primary-btn">Create group</button></form>
    <div className="video-grid">{docs.map(d => { const v = d.data() as Vault; return v.personal ? null : <a className="video-card group" href={`/${d.id}`} key={d.id}>{v.photo && <img src={v.photo} alt="" />}<strong>{v.name}</strong><span>{v.members.length} members</span></a>; })}</div>
  </main></div>;
}

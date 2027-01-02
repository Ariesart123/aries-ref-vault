import { redirect } from "next/navigation";
import "@/app/vault.css";
import JoinLink from "@/components/JoinLink";
import Tabs from "@/components/Tabs";
import { currentUser } from "@/lib/server";
import { db, type Vault } from "@/lib/vaults";
import DeleteAccount from "@/components/DeleteAccount";
import { createGroup, requestMain } from "../groups/actions";
export default async function Page() {
  const u = await currentUser(); if (!u?.email) redirect("/login?next=/home");
  const groups = (await db().collection("vaults").where("members", "array-contains", u.email).get()).docs
    .map(d => ({ id: d.id, ...(d.data() as Vault) })).filter(v => !v.personal);
  const main = u.role !== "guest";
  const asked = !main && (await db().collection("access").doc(u.uid).get()).exists;
  return <div className="app solo"><main className="main"><Tabs main={main} />
    <h1 className="heading">Welcome back</h1><p className="muted">{u.email}</p>
    <div className="video-grid">
      <a className="video-card group" href="/me"><b className="icon">▶</b><strong>My videos</strong><span>Only you can see these</span></a>
      {main && <a className="video-card group" href="/"><b className="icon">★</b><strong>Main vault</strong><span>The shared library</span></a>}
      {u.role === "admin" && <a className="video-card group" href="/admin"><b className="icon">⚙</b><strong>Site control</strong><span>Users and groups</span></a>}
    </div>
    {!main && (asked ? <p className="muted">Main vault request sent. The site admin will review it.</p>
      : <form action={requestMain} className="fold"><button className="secondary-btn">Request Main vault access</button></form>)}
    <h2 id="groups">Your groups</h2><JoinLink />
    {!groups.length && <p className="muted">No groups yet. Create one, or open a group link someone sent you.</p>}
    <div className="video-grid">{groups.map(g => <a className="video-card group" href={`/${g.id}`} key={g.id}>{g.photo ? <img src={g.photo} alt="" /> : <b className="icon">{g.name[0].toUpperCase()}</b>}<strong>{g.name}</strong>
      <span>{g.members.length} members{g.owner === u.email && g.requests.length ? ` · ${g.requests.length} requests` : ""}</span></a>)}</div>
    <details className="fold"><summary>＋ New group</summary><form action={createGroup} className="inline"><input className="field" name="name" placeholder="Group name" required /><input className="field" name="photo" type="url" placeholder="Photo link (optional)" /><button className="primary-btn">Create</button></form></details>
    {u.role !== "admin" && <DeleteAccount />}
  </main></div>;
}

export const metadata = { title: "Home" };

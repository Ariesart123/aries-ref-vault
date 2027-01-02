"use client";
import { useState } from "react";
import { removeGroup, userAction } from "@/app/admin/actions";
type U = { uid: string; email: string; blocked: boolean; wants: boolean; role: string };
type G = { id: string; name: string; owner: string; members: number };
export default function Admin({ users, groups }: { users: U[]; groups: G[] }) {
  const [q, setQ] = useState("");
  const has = (s: string) => s.toLowerCase().includes(q.toLowerCase());
  return <><h1 className="heading">Site control</h1>
    <section className="stats">{([["Users", users.length], ["Groups", groups.length], ["Main vault access", users.filter(u => u.role).length], ["Blocked", users.filter(u => u.blocked).length], ["Pending requests", users.filter(u => u.wants).length]] as const).map(([l, n]) => <div className="stat" key={l}><div className="stat-top">{l}</div><div className="stat-num">{n}</div></div>)}</section>
    <h2>Pending Main vault requests</h2>
    {!users.some(u => u.wants) && <p className="muted">No pending requests. New ones appear here.</p>}
    {users.filter(u => u.wants).map(u => <div className="inline" key={u.uid}><span className="grow">{u.email}</span><button className="primary-btn" onClick={() => userAction(u.uid, "grant")}>Approve</button><button className="secondary-btn" onClick={() => userAction(u.uid, "ungrant")}>Dismiss</button></div>)}
    <p className="muted">Block signs a user out and stops them logging in. You can undo it with Unblock.</p>
    <input className="field" placeholder="Search users or groups" value={q} onChange={e => setQ(e.target.value)} />
    <h2>Users</h2>{!users.some(u => has(u.email)) && <p className="muted">No users match your search.</p>}{users.filter(u => has(u.email)).sort((x, y) => Number(y.wants) - Number(x.wants)).map(u => <div className="inline" key={u.uid}><span className="grow">{u.email} {u.role === "admin" && "(admin)"} {u.blocked && "(blocked)"} {u.wants && <b>· wants Main vault</b>}</span>
      {u.role !== "admin" && <><button className="secondary-btn" onClick={() => userAction(u.uid, u.role ? "ungrant" : "grant")}>{u.role ? "Remove main vault" : "Give main vault"}</button>
        <button className="secondary-btn" onClick={() => confirm(`${u.blocked ? "Unblock" : "Block"} ${u.email}?`) && userAction(u.uid, u.blocked ? "unblock" : "block")}>{u.blocked ? "Unblock" : "Block"}</button></>}</div>)}
    <h2>Groups</h2>{!groups.length && <p className="muted">No groups yet.</p>}{groups.filter(g => has(g.name + g.owner)).map(g => <div className="inline" key={g.id}><span className="grow">{g.name} · {g.members} members · {g.owner}</span>
      <button className="secondary-btn" onClick={() => confirm(`Permanently delete ${g.name}?`) && removeGroup(g.id)}>Delete</button></div>)}</>;
}

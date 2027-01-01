"use client";
import { useState } from "react";
import type { Ref } from "@/lib/video";
export default function Admin({ refs, users }: { refs: Ref[]; users: { uid: string; email: string; status: string }[] }) {
  const [msg, setMsg] = useState(""), [edit, setEdit] = useState<Ref | null>(null);
  async function send(url: string, method: string, body: object) {
    const r = await fetch(url, { method, body: JSON.stringify(body) }); const d = await r.json();
    if (!r.ok) return setMsg(d.error);
    if (d.link) return setMsg(`Send this password setup link to the person: ${d.link}`);
    location.reload();
  }
  const data = (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); return Object.fromEntries(new FormData(e.currentTarget)); };
  return <main><header className="row justify-between"><h1>Admin</h1><a href="/">Library</a></header>
    <p>{refs.length} references, {new Set(refs.map(r => r.category)).size} categories, {users.filter(u => u.status === "user").length} invited users</p>
    <p role="status" className="break-all text-amber-200">{msg}</p>
    <form className="row" onSubmit={e => send("/api/users", "POST", data(e))}><input className="flex-1" name="email" type="email" placeholder="Email to invite" required /><button>Invite</button></form>
    {users.map(u => <div key={u.uid} className="row justify-between"><span>{u.email} ({u.status})</span>{u.status === "user" && <button onClick={() => confirm(`Revoke ${u.email}?`) && send("/api/users", "DELETE", { uid: u.uid })}>Revoke</button>}</div>)}
    <form key={edit?.id ?? "new"} className="card" onSubmit={e => send("/api/refs", "POST", { ...data(e), id: edit?.id })}>
      <input name="title" placeholder="Title" defaultValue={edit?.title} required /><input name="url" type="url" placeholder="YouTube link" defaultValue={edit?.url} required />
      <input name="category" placeholder="Category" defaultValue={edit?.category} /><input name="tags" placeholder="Tags, comma separated" defaultValue={edit?.tags.join(", ")} />
      <textarea name="description" placeholder="Description" defaultValue={edit?.description} />
      <div className="row"><button>{edit ? "Save changes" : "Add reference"}</button>{edit && <button type="button" onClick={() => setEdit(null)}>Cancel</button>}</div></form>
    {refs.map(r => <div key={r.id} className="row justify-between"><span>{r.title}</span><div className="row"><button onClick={() => setEdit(r)}>Edit</button>
      <button onClick={() => confirm(`Delete ${r.title}?`) && send("/api/refs", "DELETE", { id: r.id })}>Delete</button></div></div>)}
  </main>;
}

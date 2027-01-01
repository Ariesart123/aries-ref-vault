"use client";
import { useEffect, useState } from "react";
import type { Ref } from "@/lib/video";
export default function Library({ refs, admin }: { refs: Ref[]; admin: boolean }) {
  const [q, setQ] = useState(""), [cat, setCat] = useState(""), [tag, setTag] = useState(""), [onlyFav, setOnly] = useState(false);
  const [fav, setFav] = useState<string[]>([]), [open, setOpen] = useState<Ref | null>(null);
  useEffect(() => { try { setFav(JSON.parse(localStorage.getItem("fav") ?? "[]")); } catch (e) { console.warn(e); } }, []);
  const toggle = (id: string) => { const n = fav.includes(id) ? fav.filter(x => x !== id) : [...fav, id]; setFav(n);
    try { localStorage.setItem("fav", JSON.stringify(n)); } catch (e) { console.warn(e); } };
  const shown = refs.filter(r => r.title.toLowerCase().includes(q.toLowerCase()) && (!cat || r.category === cat) && (!tag || r.tags.includes(tag)) && (!onlyFav || fav.includes(r.id)));
  const pick = (label: string, v: string, set: (s: string) => void, all: string[]) =>
    <select aria-label={label} className="w-auto!" value={v} onChange={e => set(e.target.value)}><option value="">{label}</option>{[...new Set(all)].map(x => <option key={x}>{x}</option>)}</select>;
  return <main>
    <header className="row justify-between"><h1>Ref Vault</h1><div className="row">{admin && <a href="/admin">Admin</a>}
      <button onClick={async () => { await fetch("/api/session", { method: "DELETE" }); location.assign("/login"); }}>Sign out</button></div></header>
    <div className="row"><input className="flex-1" placeholder="Search titles" value={q} onChange={e => setQ(e.target.value)} />
      {pick("All categories", cat, setCat, refs.map(r => r.category))}{pick("All tags", tag, setTag, refs.flatMap(r => r.tags))}
      <button aria-pressed={onlyFav} onClick={() => setOnly(!onlyFav)}>{onlyFav ? "Show all" : "Favorites"}</button></div>
    {open && <section className="card"><iframe className="aspect-video w-full rounded-xl" src={`https://www.youtube.com/embed/${open.videoId}`} title={open.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" />
      <h2 className="text-xl">{open.title}</h2><p className="text-zinc-400">{open.description}</p>
      <div className="row"><button onClick={() => navigator.clipboard.writeText(open.url)}>Copy link</button><button onClick={() => setOpen(null)}>Close</button></div></section>}
    {!shown.length && <p className="text-zinc-400">No references match.</p>}
    <div className="grid-cards">{shown.map(r => <article key={r.id} className="card">
      <button className="block w-full rounded-xl! p-0!" onClick={() => { setOpen(r); scrollTo({ top: 0, behavior: "smooth" }); }}>
        <img className="aspect-video w-full rounded-xl object-cover" src={`https://i.ytimg.com/vi/${r.videoId}/hqdefault.jpg`} alt={`Play ${r.title}`} /></button>
      <h3>{r.title}</h3><div className="row justify-between text-sm text-zinc-400"><span>{r.category}</span><button onClick={() => toggle(r.id)}>{fav.includes(r.id) ? "★ Saved" : "☆ Save"}</button></div>
    </article>)}</div></main>;
}

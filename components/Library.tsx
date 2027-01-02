"use client";
import "@/app/vault.css";
import Player from "./Player";
import { useEffect, useState } from "react";
import { videoId, type Ref } from "@/lib/video";

type Marks = { fav: string[]; watched: string[] };
type Draft = { id?: string; url?: string; title?: string; category?: string; tags?: string; description?: string };
const VIEWS = { all: "All videos", unwatched: "Watch later", watched: "Watched", favorites: "Favorites" } as const;
const thumb = (v: string) => `https://i.ytimg.com/vi/${v}/hqdefault.jpg`;
const api = async (method: string, body: object) => {
  const r = await fetch("/api/refs", { method, body: JSON.stringify(body) });
  if (!r.ok) alert((await r.json()).error);
  return r.ok;
};

export default function Library({ refs, admin, logo, header }: { header: React.ReactNode; refs: Ref[]; admin: boolean; logo: string }) {
  const [view, setView] = useState<keyof typeof VIEWS>("all"), [q, setQ] = useState(""), [cat, setCat] = useState("");
  const [oldest, setOldest] = useState(false), [list, setList] = useState(false), [menu, setMenu] = useState(false);
  const [marks, setMarks] = useState<Marks>({ fav: [], watched: [] });
  const [playing, setPlaying] = useState<Ref | null>(null), [draft, setDraft] = useState<Draft | null>(null);

  useEffect(() => { try { const m = localStorage.getItem("marks"); if (m) setMarks(JSON.parse(m)); } catch (e) { console.warn(e); } }, []);
  useEffect(() => { document.body.classList.toggle("player-mode", !!playing); return () => document.body.classList.remove("player-mode"); }, [playing]);
  const toggle = (key: keyof Marks, id: string) => {
    const next = { ...marks, [key]: marks[key].includes(id) ? marks[key].filter(x => x !== id) : [...marks[key], id] };
    setMarks(next);
    try { localStorage.setItem("marks", JSON.stringify(next)); } catch (e) { console.warn(e); }
  };
  const inView = refs.filter(r => view === "all" || (view === "favorites" ? marks.fav.includes(r.id) : marks.watched.includes(r.id) === (view === "watched")));
  const cats = [...new Set(inView.map(r => r.category))];
  const shown = inView.filter(r => (!cat || r.category === cat) && [r.title, r.description, r.category, ...r.tags].join(" ").toLowerCase().includes(q.toLowerCase()));
  if (oldest) shown.reverse();
  const watched = refs.filter(r => marks.watched.includes(r.id)).length;

  function pickLogo(file?: File) {
    if (!file) return;
    const img = new Image();
    img.onload = async () => {
      const c = document.createElement("canvas"); c.width = c.height = 96;
      const k = 96 / Math.max(img.width, img.height);
      c.getContext("2d")!.drawImage(img, (96 - img.width * k) / 2, (96 - img.height * k) / 2, img.width * k, img.height * k);
      const r = await fetch("/api/logo", { method: "POST", body: JSON.stringify({ logo: c.toDataURL("image/png") }) });
      if (r.ok) location.reload(); else alert((await r.json()).error);
    };
    img.src = URL.createObjectURL(file);
  }
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (await api("POST", { ...Object.fromEntries(new FormData(e.currentTarget).entries()), id: draft?.id })) location.reload();
  }
  function exportData() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ videos: refs.map(r => ({ ...r, notes: r.description })) }, null, 2)], { type: "application/json" }));
    a.download = "ref-vault-backup.json"; a.click(); URL.revokeObjectURL(a.href);
  }
  async function importData(file?: File) {
    if (!file) return;
    try {
      const have = new Set(refs.map(r => r.videoId));
      for (const v of JSON.parse(await file.text()).videos) {
        const id = videoId(v.url ?? "");
        if (!id || have.has(id)) continue;
        have.add(id);
        if (!(await api("POST", { url: v.url, title: v.title, category: v.category, tags: [v.tags ?? []].flat().join(", "), description: v.notes }))) break;
      }
      location.reload();
    } catch { alert("That file is not a valid backup."); }
  }
  const step = (d: number) => { const i = refs.findIndex(r => r.id === playing?.id) + d; if (refs[i]) setPlaying(refs[i]); };

  return <div className="app">
    <aside className={`sidebar ${menu ? "open" : ""}`}>
      <div className="brand"><div className="brand-icon">{logo ? <img src={logo} alt="" /> : "▶"}</div><div className="brand-name">Ref <span>Vault</span></div></div>
      <a className="side-link" href="/home">← Home</a>
      <div className="nav-label">LIBRARY</div>
      <nav className="nav">{(Object.keys(VIEWS) as (keyof typeof VIEWS)[]).map(k => <button key={k} className={view === k ? "active" : ""} onClick={() => { setView(k); setCat(""); setMenu(false); setPlaying(null); }}>{VIEWS[k]}{k === "all" && <span className="count">{refs.length}</span>}</button>)}</nav>
      <div className="nav-label" style={{ marginTop: 29 }}>YOUR SPACE</div>
      <nav className="nav"><button onClick={exportData}>Export library</button>
        {admin && <label className="side-link">Import backup<input type="file" accept="application/json" hidden onChange={e => importData(e.target.files?.[0])} /></label>}
        {admin && <a className="side-link" href="/admin">Site control</a>}
        <button onClick={async () => { await fetch("/api/session", { method: "DELETE" }); location.assign("/login"); }}>Sign out</button></nav>
    </aside>
    <main className="main">{header}
      <header className="topbar">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}><button className="icon-btn mobile-menu" aria-label="Open menu" onClick={() => setMenu(!menu)}>☰</button>
          <div><div className="eyebrow">MAIN VAULT · SHARED WITH INVITED MEMBERS</div><h1 className="heading">Main vault. <em>Shared references.</em></h1></div></div>
        {admin && <div className="top-actions"><label className="secondary-btn" title="Change logo">{logo ? <img src={logo} alt="" /> : "◈"} Logo<input type="file" accept="image/*" hidden onChange={e => pickLogo(e.target.files?.[0])} /></label><button className="primary-btn" onClick={() => setDraft({})}>＋ Add video</button></div>}
      </header>
      <section className="stats">{([["Total videos", refs.length], ["To watch", refs.length - watched], ["Completed", watched], ["Favorites", refs.filter(r => marks.fav.includes(r.id)).length]] as const).map(([label, n]) =>
        <div className="stat" key={label}><div className="stat-top">{label}</div><div className="stat-num">{n}</div></div>)}</section>
      {playing && <Player key={playing.id} video={playing} watched={marks.watched.includes(playing.id)} fav={marks.fav.includes(playing.id)}
        toggle={k => toggle(k, playing.id)} step={step} close={() => setPlaying(null)} />}
      <section>
        <div className="section-head"><div><h2>{cat ? `${cat} · ${shown.length} video${shown.length === 1 ? "" : "s"}` : VIEWS[view]}</h2></div><button className="secondary-btn" onClick={() => setOldest(!oldest)}>{oldest ? "↑ Oldest first" : "↓ Newest first"}</button></div>
        <div className="toolbar"><div className="search-wrap"><span /><input className="search-input" placeholder="Search titles, notes, tags…" value={q} onChange={e => setQ(e.target.value)} /></div>
          <div className="view-toggle"><button aria-label="Grid view" className={list ? "" : "active"} onClick={() => setList(false)}>▦</button><button aria-label="List view" className={list ? "active" : ""} onClick={() => setList(true)}>☰</button></div></div>
        <div className="chips">{["", ...cats].map(c => <button key={c} className={`chip ${cat === c ? "active" : ""}`} onClick={() => setCat(c)}>{c || "All"}</button>)}</div>
        <div className={list ? "list-view" : "video-grid"}>
          {!shown.length && <div className="empty"><h3>{refs.length ? "No matching videos" : "Your library is waiting"}</h3>{(q || cat) && <button className="secondary-btn" onClick={() => { setQ(""); setCat(""); }}>Clear search and filters</button>}</div>}
          {shown.map(r => <article className="video-card" key={r.id}>
            <a className="thumb" href={r.url} aria-label={`Play ${r.title}`} onClick={e => { e.preventDefault(); setPlaying(r); scrollTo(0, 0); }}><img src={thumb(r.videoId)} alt="" loading="lazy" /><div className="card-play"><span>▶</span></div></a>
            <div className="card-body"><div className="card-meta"><span className="category-dot" /><span className="category">{r.category}</span>{marks.watched.includes(r.id) && <span className="watched">Watched</span>}</div>
              <h3 className="card-title" title={r.title}>{r.title}</h3><div className="card-note">{r.description || "No notes added"} {r.tags.map(t => `#${t}`).join(" ")}</div>
              <div className="card-footer"><span className="date">{r.added.slice(0, 10)}</span><div className="card-actions">
                <button title="Favorite" className={marks.fav.includes(r.id) ? "fav" : ""} onClick={() => toggle("fav", r.id)}>★</button>
                <button title="Toggle watched" onClick={() => toggle("watched", r.id)}>✓</button>
                {admin && <button title="Edit" onClick={() => setDraft({ ...r, tags: r.tags.join(", ") })}>✎</button>}
                {admin && <button title="Delete" onClick={async () => { if (confirm(`Delete ${r.title}?`) && await api("DELETE", { id: r.id })) location.reload(); }}>🗑</button>}
              </div></div></div></article>)}
        </div>
      </section>
    </main>
    {draft && <div className="modal-backdrop show"><div className="modal">
      <div className="modal-head"><h3>{draft.id ? "Edit video details" : "Add to your library"}</h3><button className="close" onClick={() => setDraft(null)}>×</button></div>
      <form onSubmit={save}><datalist id="cats">{[...new Set(["Tutorials", "Inspiration", "Music", ...refs.map(r => r.category)])].map(c => <option key={c} value={c} />)}</datalist>
        <label className="form-label">YOUTUBE URL *</label><input className="field" name="url" required defaultValue={draft.url} />
        <label className="form-label">VIDEO TITLE *</label><input className="field" name="title" required defaultValue={draft.title} />
        <div className="form-row"><div><label className="form-label">CATEGORY</label><input className="field" name="category" list="cats" defaultValue={draft.category ?? "Tutorials"} /></div><div><label className="form-label">TAGS</label><input className="field" name="tags" defaultValue={draft.tags} /></div></div>
        <label className="form-label">YOUR NOTES</label><textarea className="field textarea" name="description" defaultValue={draft.description} />
        <div className="modal-actions"><button type="button" className="secondary-btn" onClick={() => setDraft(null)}>Cancel</button><button className="primary-btn">Save to library</button></div>
      </form></div></div>}
  </div>;
}

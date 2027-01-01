"use client";
import "@/app/vault.css";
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

export default function Library({ refs, admin }: { refs: Ref[]; admin: boolean }) {
  const [view, setView] = useState<keyof typeof VIEWS>("all"), [q, setQ] = useState(""), [cat, setCat] = useState("");
  const [oldest, setOldest] = useState(false), [list, setList] = useState(false), [menu, setMenu] = useState(false);
  const [marks, setMarks] = useState<Marks>({ fav: [], watched: [] });
  const [playing, setPlaying] = useState<Ref | null>(null), [draft, setDraft] = useState<Draft | null>(null), [quick, setQuick] = useState("");

  useEffect(() => { try { const m = localStorage.getItem("marks"); if (m) setMarks(JSON.parse(m)); } catch (e) { console.warn(e); } }, []);
  useEffect(() => { document.body.classList.toggle("player-mode", !!playing); return () => document.body.classList.remove("player-mode"); }, [playing]);
  const toggle = (key: keyof Marks, id: string) => {
    const next = { ...marks, [key]: marks[key].includes(id) ? marks[key].filter(x => x !== id) : [...marks[key], id] };
    setMarks(next);
    try { localStorage.setItem("marks", JSON.stringify(next)); } catch (e) { console.warn(e); }
  };
  const cats = [...new Set(refs.map(r => r.category))];
  const shown = refs.filter(r => (view === "all" || (view === "favorites" ? marks.fav.includes(r.id) : marks.watched.includes(r.id) === (view === "watched")))
    && (!cat || r.category === cat) && [r.title, r.description, r.category, ...r.tags].join(" ").toLowerCase().includes(q.toLowerCase()));
  if (oldest) shown.reverse();
  const watched = refs.filter(r => marks.watched.includes(r.id)).length;

  async function add(url: string) {
    let title = "";
    if (videoId(url)) try { title = (await (await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}`)).json()).title; } catch (e) { console.warn(e); }
    setDraft({ url, title });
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
      <div className="brand"><div className="brand-icon">▶</div><div className="brand-name">Ref <span>Vault</span></div></div>
      <div className="nav-label">LIBRARY</div>
      <nav className="nav">{(Object.keys(VIEWS) as (keyof typeof VIEWS)[]).map(k => <button key={k} className={view === k ? "active" : ""} onClick={() => { setView(k); setMenu(false); }}>{VIEWS[k]}{k === "all" && <span className="count">{refs.length}</span>}</button>)}</nav>
      <div className="nav-label" style={{ marginTop: 29 }}>YOUR SPACE</div>
      <nav className="nav"><button onClick={exportData}>Export library</button>
        {admin && <label className="side-link">Import backup<input type="file" accept="application/json" hidden onChange={e => importData(e.target.files?.[0])} /></label>}
        {admin && <a className="side-link" href="/admin">Admin</a>}
        <button onClick={async () => { await fetch("/api/session", { method: "DELETE" }); location.assign("/login"); }}>Sign out</button></nav>
    </aside>
    <main className="main">
      <header className="topbar">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}><button className="icon-btn mobile-menu" aria-label="Open menu" onClick={() => setMenu(!menu)}>☰</button>
          <div><div className="eyebrow">PERSONAL VIDEO LIBRARY</div><h1 className="heading">Your videos. <em>Your collection.</em></h1></div></div>
        {admin && <div className="top-actions"><button className="primary-btn" onClick={() => setDraft({})}>＋ Add video</button></div>}
      </header>
      <section className="hero">
        <div><h2>Save it now. Find it anytime.</h2><p>{admin ? "Drop a YouTube link below and build your own curated video library." : "Browse your curated video library."}</p>
          {admin && <div className="add-row"><input className="url-input" placeholder="Paste YouTube URL here…" value={quick} onChange={e => setQuick(e.target.value)} /><button className="primary-btn" onClick={() => add(quick)}>Save video →</button></div>}</div>
        <div className="hero-art"><div className="play-tile">▶</div></div>
      </section>
      <section className="stats">{([["Total videos", refs.length], ["To watch", refs.length - watched], ["Completed", watched], ["Favorites", refs.filter(r => marks.fav.includes(r.id)).length]] as const).map(([label, n]) =>
        <div className="stat" key={label}><div className="stat-top">{label}</div><div className="stat-num">{n}</div></div>)}</section>
      {playing && <section className="player-panel open">
        <div className="player-top"><h2>{playing.title}</h2><button className="player-close" onClick={() => setPlaying(null)}>← Back to library</button></div>
        <div className="player-stage"><div id="ytPlayer"><iframe src={`https://www.youtube.com/embed/${playing.videoId}?autoplay=1&rel=0`} title={playing.title} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" /></div></div>
        <div className="player-content"><div className="player-toolbar">
          <button className="secondary-btn" onClick={() => step(-1)}>← Previous</button><button className="secondary-btn" onClick={() => step(1)}>Next →</button>
          <button className="secondary-btn" onClick={() => toggle("watched", playing.id)}>{marks.watched.includes(playing.id) ? "✓ Watched" : "Mark watched"}</button>
          <button className="secondary-btn" onClick={() => toggle("fav", playing.id)}>{marks.fav.includes(playing.id) ? "♥ Favorite" : "♡ Favorite"}</button>
          <button className="secondary-btn" onClick={() => navigator.clipboard.writeText(playing.url)}>⧉ Copy video link</button></div>
          <p className="player-hint">{playing.description}</p></div>
      </section>}
      <section>
        <div className="section-head"><div><h2>{VIEWS[view]}</h2></div><button className="secondary-btn" onClick={() => setOldest(!oldest)}>{oldest ? "↑ Oldest first" : "↓ Newest first"}</button></div>
        <div className="toolbar"><div className="search-wrap"><span /><input className="search-input" placeholder="Search titles, notes, tags…" value={q} onChange={e => setQ(e.target.value)} /></div>
          <div className="view-toggle"><button aria-label="Grid view" className={list ? "" : "active"} onClick={() => setList(false)}>▦</button><button aria-label="List view" className={list ? "active" : ""} onClick={() => setList(true)}>☰</button></div></div>
        <div className="chips">{["", ...cats].map(c => <button key={c} className={`chip ${cat === c ? "active" : ""}`} onClick={() => setCat(c)}>{c || "All"}</button>)}</div>
        <div className={list ? "list-view" : "video-grid"}>
          {!shown.length && <div className="empty"><h3>{refs.length ? "No matching videos" : "Your library is waiting"}</h3></div>}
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
      <form onSubmit={save}>
        <label className="form-label">YOUTUBE URL *</label><input className="field" name="url" required defaultValue={draft.url} />
        <label className="form-label">VIDEO TITLE *</label><input className="field" name="title" required defaultValue={draft.title} />
        <div className="form-row"><div><label className="form-label">CATEGORY</label><input className="field" name="category" defaultValue={draft.category ?? "Tutorials"} /></div><div><label className="form-label">TAGS</label><input className="field" name="tags" defaultValue={draft.tags} /></div></div>
        <label className="form-label">YOUR NOTES</label><textarea className="field textarea" name="description" defaultValue={draft.description} />
        <div className="modal-actions"><button type="button" className="secondary-btn" onClick={() => setDraft(null)}>Cancel</button><button className="primary-btn">Save to library</button></div>
      </form></div></div>}
  </div>;
}

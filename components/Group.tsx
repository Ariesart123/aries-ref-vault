"use client";
import { useEffect, useState } from "react";
import Player from "./Player";
import { addVideos, deleteGroup, invite, manage, removeVideo, settings } from "@/app/groups/actions";
import type { Vault } from "@/lib/vaults";
import type { Ref } from "@/lib/video";

export default function Group({ id, vault, videos, owner }: { id: string; vault: Vault; videos: Ref[]; owner: boolean }) {
  const [playing, setPlaying] = useState<Ref | null>(null), [cat, setCat] = useState("");
  const [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const [marks, setMarks] = useState<string[]>([]);
  useEffect(() => { try { setMarks(JSON.parse(localStorage.getItem(`marks:${id}`) ?? "[]")); } catch (e) { console.warn(e); } }, [id]);
  useEffect(() => { document.body.classList.toggle("player-mode", !!playing); return () => document.body.classList.remove("player-mode"); }, [playing]);
  const toggle = (m: string) => { const next = marks.includes(m) ? marks.filter(x => x !== m) : [...marks, m]; setMarks(next);
    try { localStorage.setItem(`marks:${id}`, JSON.stringify(next)); } catch (e) { console.warn(e); } };
  const step = (d: number) => { const n = videos[videos.findIndex(v => v.id === playing?.id) + d]; if (n) setPlaying(n); };
  async function importLinks(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; setBusy(true); setMsg("");
    try {
      const { added, skipped } = await addVideos(id, new FormData(form));
      const box = form.elements.namedItem("urls") as HTMLTextAreaElement;
      box.value = skipped.join("\n");
      setMsg(`${added} video${added === 1 ? "" : "s"} added.${skipped.length ? ` ${skipped.length} not added: they are not valid YouTube links, or over the limit of 25. They are still in the box.` : ""}`);
    } catch { setMsg("Import failed. Your links are still in the box, so try again."); }
    setBusy(false);
  }
  return <>
    {playing && <Player key={playing.id} video={playing} fav={marks.includes(`f${playing.id}`)} watched={marks.includes(`w${playing.id}`)} toggle={k => toggle(k[0] + playing.id)} step={step} close={() => setPlaying(null)} />}
    <section><h1 className="heading">{vault.photo && <img className="avatar" src={vault.photo} alt="" />}{vault.name}</h1>
      {!vault.personal && <button className="secondary-btn" onClick={() => navigator.clipboard.writeText(location.href)}>Copy group link</button>}</section>
    <details className="fold" open={!videos.length || undefined}><summary>＋ Add videos</summary><form onSubmit={importLinks} className="inline"><textarea className="field" name="urls" placeholder="Paste YouTube links, one per line (max 25)" required /><input className="field" name="category" placeholder="Category" /><button className="primary-btn" disabled={busy}>{busy ? "Importing…" : "Import"}</button></form><p role="status">{msg}</p></details>
    <section><div className="chips">{["", ...new Set(videos.map(v => v.category))].map(c => <button key={c} className={`chip ${c === cat ? "active" : ""}`} onClick={() => setCat(c)}>{c || "All"}</button>)}</div>
      {!videos.length && <div className="empty"><h3>No videos yet</h3><p>Paste YouTube links above and press Import. You can then filter by category, favorite videos and use the study tools.</p></div>}
      <div className="video-grid">{videos.filter(v => !cat || v.category === cat).map(v => <article className="video-card" key={v.id}>
        <button className="thumb" aria-label={`Play ${v.title}`} onClick={() => { setPlaying(v); scrollTo(0, 0); }}><img src={`https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`} alt="" /></button>
        <div className="card-body"><h3 className="card-title">{v.title}</h3><div className="card-note">{v.category}</div>
          {owner && <button className="secondary-btn" onClick={() => confirm("Delete this video?") && removeVideo(id, v.id)}>Delete</button>}</div></article>)}</div></section>
    {owner && !vault.personal && <details className="fold"><summary>⚙ Group settings{vault.requests.length > 0 && ` (${vault.requests.length} requests)`}</summary>
      <form action={invite.bind(null, id)} className="inline"><input className="field" name="email" type="email" placeholder="Invite by Google email" required /><button className="primary-btn">Invite</button></form>
      <h3>Invite requests ({vault.requests.length})</h3>{vault.requests.map(e => <p className="inline" key={e}><span>{e}</span><button className="primary-btn" onClick={() => manage(id, "add", e)}>Approve</button><button className="secondary-btn" onClick={() => manage(id, "reject", e)}>Reject</button></p>)}
      <h3>Members</h3>{vault.members.map(e => <p className="inline" key={e}><span>{e}</span>{e !== vault.owner && <button className="secondary-btn" onClick={() => confirm(`Remove ${e}?`) && manage(id, "remove", e)}>Remove</button>}</p>)}
      <h3>Settings</h3><form action={settings.bind(null, id)} className="inline"><input className="field" name="name" defaultValue={vault.name} /><input className="field" name="photo" type="url" placeholder="Photo link" defaultValue={vault.photo} /><button className="secondary-btn">Save</button></form>
      <button className="primary-btn" onClick={() => confirm(`Permanently delete ${vault.name} and all its videos?`) && deleteGroup(id)}>Delete group permanently</button></details>}
  </>;
}

"use client";
import { useEffect, useRef, useState } from "react";
import type { Ref } from "@/lib/video";

type YTPlayer = { getCurrentTime(): number; seekTo(s: number, ahead: boolean): void; setPlaybackRate(r: number): void };
type YTWindow = Window & { YT?: { Player?: new (el: HTMLIFrameElement, o: object) => YTPlayer }; onYouTubeIframeAPIReady?: () => void };
type Note = { t: number; text: string };
const clock = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

export default function Player({ video, watched, fav, toggle, step, close }: { video: Ref; watched: boolean; fav: boolean; toggle: (k: "fav" | "watched") => void; step: (d: number) => void; close: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null), player = useRef<YTPlayer | null>(null);
  const [ready, setReady] = useState(false), [text, setText] = useState(""), [notes, setNotes] = useState<Note[]>([]);
  const key = `notes:${video.id}`;

  useEffect(() => {
    try { setNotes(JSON.parse(localStorage.getItem(key) ?? "[]")); } catch (e) { console.warn(e); }
    const w = window as YTWindow;
    const init = () => { if (frame.current && w.YT?.Player) new w.YT.Player(frame.current, { events: { onReady: (e: { target: YTPlayer }) => { player.current = e.target; setReady(true); } } }); };
    if (w.YT?.Player) init();
    else {
      w.onYouTubeIframeAPIReady = init;
      if (!document.getElementById("yt-api")) document.head.append(Object.assign(document.createElement("script"), { id: "yt-api", src: "https://www.youtube.com/iframe_api" }));
    }
  }, [key]);

  const keep = (next: Note[]) => { setNotes(next); try { localStorage.setItem(key, JSON.stringify(next)); } catch (e) { console.warn(e); } };
  const now = () => Math.floor(player.current?.getCurrentTime() ?? 0);
  const seek = (t: number) => player.current?.seekTo(Math.max(0, t), true);
  const copy = (s: string) => navigator.clipboard.writeText(s);
  const Btn = (label: string, on: () => void, needsPlayer = false) => <button className="secondary-btn" disabled={needsPlayer && !ready} onClick={on}>{label}</button>;

  return <section className="player-panel open">
    <div className="player-top"><h2>{video.title}</h2><button className="player-close" onClick={close}>← Back</button></div>
    <div className="player-stage"><div id="ytPlayer"><iframe ref={frame} src={`https://www.youtube.com/embed/${video.videoId}?enablejsapi=1&rel=0`} title={video.title} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen /></div></div>
    <div className="player-content">
      <div className="player-toolbar">
        {Btn("← Previous", () => step(-1))}{Btn("Next →", () => step(1))}{Btn("↶ 10 sec", () => seek(now() - 10), true)}{Btn("10 sec ↷", () => seek(now() + 10), true)}
        {Btn(watched ? "✓ Watched" : "Mark watched", () => toggle("watched"))}{Btn(fav ? "♥ Favorite" : "♡ Favorite", () => toggle("fav"))}
        {Btn("Copy link", () => copy(video.url))}{Btn("Copy link at time", () => copy(`https://youtu.be/${video.videoId}?t=${now()}`), true)}
        <select className="secondary-btn" aria-label="Playback speed" defaultValue="1" disabled={!ready} onChange={e => player.current?.setPlaybackRate(Number(e.target.value))}>{[0.25, 0.5, 0.75, 1, 1.25, 1.5, 2].map(r => <option key={r} value={r}>{r}×</option>)}</select>
      </div>
      <p className="player-hint">{video.description}</p>
      <div className="player-columns">
        <div className="player-box"><h3>Mark an important moment</h3>
          <form className="timestamp-form" onSubmit={e => { e.preventDefault(); keep([...notes, { t: now(), text }].sort((a, b) => a.t - b.t)); setText(""); }}>
            <input placeholder="Note at current time…" required value={text} onChange={e => setText(e.target.value)} /><button className="primary-btn" disabled={!ready}>Save</button></form></div>
        <div className="player-box"><h3>Saved moments (only you)</h3>
          {notes.map((n, i) => <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6 }}><button className="secondary-btn" onClick={() => seek(n.t)}>{clock(n.t)}</button><span style={{ flex: 1 }}>{n.text}</span><button className="secondary-btn" aria-label="Delete note" onClick={() => keep(notes.filter((_, j) => j !== i))}>×</button></div>)}
        </div>
      </div>
    </div>
  </section>;
}

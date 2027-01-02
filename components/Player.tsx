"use client";
import { useEffect, useRef, useState } from "react";
import type { Ref } from "@/lib/video";

type YTPlayer = { getCurrentTime(): number; seekTo(s: number, ahead: boolean): void; setPlaybackRate(r: number): void; playVideo(): void; pauseVideo(): void };
type YTWindow = Window & { YT?: { Player?: new (el: HTMLIFrameElement, o: object) => YTPlayer }; onYouTubeIframeAPIReady?: () => void };
type Note = { t: number; text: string };
const clock = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;

export default function Player({ video, watched, fav, toggle, step, close }: { video: Ref; watched: boolean; fav: boolean; toggle: (k: "fav" | "watched") => void; step: (d: number) => void; close: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null), yt = useRef<YTPlayer | null>(null);
  const [ready, setReady] = useState(false), [tab, setTab] = useState<"study" | "cuts" | "notes">("study");
  const [a, setA] = useState<number | null>(null), [b, setB] = useState<number | null>(null);
  const [mirror, setMirror] = useState(false), [mono, setMono] = useState(false), [grid, setGrid] = useState(false), [crop, setCrop] = useState("");
  const [cuts, setCuts] = useState<number[]>([]), [notes, setNotes] = useState<Note[]>([]), [text, setText] = useState("");
  const key = `notes:${video.id}`;

  useEffect(() => {
    try { setNotes(JSON.parse(localStorage.getItem(key) ?? "[]")); } catch (e) { console.warn(e); }
    const w = window as YTWindow;
    const init = () => { if (frame.current && w.YT?.Player) new w.YT.Player(frame.current, { events: { onReady: (e: { target: YTPlayer }) => { yt.current = e.target; setReady(true); } } }); };
    if (w.YT?.Player) init();
    else { w.onYouTubeIframeAPIReady = init;
      if (!document.getElementById("yt-api")) document.head.append(Object.assign(document.createElement("script"), { id: "yt-api", src: "https://www.youtube.com/iframe_api" })); }
  }, [key]);
  useEffect(() => {
    if (a === null || b === null || b <= a) return;
    const t = setInterval(() => { if ((yt.current?.getCurrentTime() ?? 0) >= b) yt.current?.seekTo(a, true); }, 100);
    return () => clearInterval(t);
  }, [a, b]);

  const now = () => yt.current?.getCurrentTime() ?? 0;
  const seek = (t: number) => yt.current?.seekTo(Math.max(0, t), true);
  const nudge = (d: number) => { yt.current?.pauseVideo(); seek(now() + d); };
  const keep = (next: Note[]) => { setNotes(next); try { localStorage.setItem(key, JSON.stringify(next)); } catch (e) { console.warn(e); } };
  const toAE = () => {
    const marks = [...notes, ...cuts.map((t, i) => ({ t, text: `Cut ${i + 1}` }))];
    const code = `var c=app.project.activeItem;if(c&&c instanceof CompItem){var m=${JSON.stringify(marks)};for(var i=0;i<m.length;i++)c.markerProperty.setValueAtTime(m[i].t,new MarkerValue(m[i].text));}else{alert("Open a comp first");}`;
    const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob([code])); link.download = "ref-markers.jsx"; link.click(); URL.revokeObjectURL(link.href);
  };
  const Btn = (label: string, on: () => void, active = false, needs = true) => <button className={`secondary-btn ${active ? "on" : ""}`} disabled={needs && !ready} onClick={on}>{label}</button>;

  return <section className="player-panel open">
    <div className="player-top"><h2>{video.title}</h2><button className="player-close" onClick={close}>← Back</button></div>
    <div className="player-stage"><div id="ytPlayer" className="study">
      <iframe ref={frame} style={{ transform: mirror ? "scaleX(-1)" : "none", filter: mono ? "grayscale(1) contrast(1.15)" : "none" }} src={`https://www.youtube.com/embed/${video.videoId}?enablejsapi=1&rel=0`} title={video.title} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen />
      {grid && <div className="thirds" />}{crop && <div className="crop" style={{ aspectRatio: crop, ...(crop === "9/16" ? { height: "100%" } : { width: "100%" }) }} />}
    </div></div>
    <div className="player-content">
      <div className="inline">{Btn("← Prev video", () => step(-1), false, false)}{Btn("Next video →", () => step(1), false, false)}{Btn(watched ? "✓ Watched" : "Mark watched", () => toggle("watched"), watched, false)}{Btn(fav ? "♥ Favorite" : "♡ Favorite", () => toggle("fav"), fav, false)}</div>
      <div className="inline">{(["study", "cuts", "notes"] as const).map(k => <button key={k} className={`chip ${tab === k ? "active" : ""}`} onClick={() => setTab(k)}>{k === "study" ? "Study tools" : k === "cuts" ? "Cut analyser" : "Moments"}</button>)}</div>
      {tab === "study" && <><div className="inline">{Btn(a === null ? "Set loop A" : `A ${clock(a)}`, () => setA(now()), a !== null)}{Btn(b === null ? "Set loop B" : `B ${clock(b)}`, () => setB(now()), b !== null)}{Btn("Clear loop", () => { setA(null); setB(null); })}{Btn("‹ Frame", () => nudge(-1 / 30))}{Btn("Frame ›", () => nudge(1 / 30))}{Btn("0.25× slow", () => yt.current?.setPlaybackRate(0.25))}{Btn("1×", () => yt.current?.setPlaybackRate(1))}</div>
        <div className="inline">{Btn("Mirror", () => setMirror(!mirror), mirror, false)}{Btn("Black & white", () => setMono(!mono), mono, false)}{Btn("Thirds grid", () => setGrid(!grid), grid, false)}{Btn("9:16 guide", () => setCrop(crop === "9/16" ? "" : "9/16"), crop === "9/16", false)}{Btn("Cinema 2.39 guide", () => setCrop(crop === "2.39/1" ? "" : "2.39/1"), crop === "2.39/1", false)}</div></>}
      {tab === "cuts" && <><p className="player-hint">Play the video and tap Cut on every edit to measure its pacing.</p>
        <div className="inline">{Btn("✂ Cut", () => setCuts([...cuts, now()].sort((x, y) => x - y)))}{Btn("Undo", () => setCuts(cuts.slice(0, -1)))}<b>{cuts.length} cuts{cuts.length > 1 && ` · average shot ${((cuts[cuts.length - 1] - cuts[0]) / (cuts.length - 1)).toFixed(2)}s`}</b></div>
        <div className="inline">{cuts.map((t, i) => <button key={i} className="chip" onClick={() => seek(t)}>{clock(t)}</button>)}</div></>}
      {tab === "notes" && <><form className="inline" onSubmit={e => { e.preventDefault(); keep([...notes, { t: now(), text }].sort((x, y) => x.t - y.t)); setText(""); }}><input className="field" placeholder="What is important here?" required value={text} onChange={e => setText(e.target.value)} /><button className="primary-btn" disabled={!ready}>Save moment</button></form>
        {notes.map((n, i) => <div className="inline" key={i}><button className="chip" onClick={() => seek(n.t)}>{clock(n.t)}</button><span className="grow">{n.text}</span><button className="chip" aria-label="Delete" onClick={() => keep(notes.filter((_, j) => j !== i))}>×</button></div>)}</>}
      {(notes.length > 0 || cuts.length > 0) && <div className="inline">{Btn("Export markers to After Effects (.jsx)", toAE, false, false)}</div>}
    </div>
  </section>;
}

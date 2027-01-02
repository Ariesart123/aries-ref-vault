"use client";
import { useState } from "react";
export default function JoinLink() {
  const [link, setLink] = useState(""), [msg, setMsg] = useState("");
  return <form className="inline" onSubmit={e => { e.preventDefault(); const code = link.match(/[a-z]{3}-\d{4}-\d{2}/i)?.[0].toLowerCase();
    if (code) location.assign(`/${code}`); else setMsg("That is not a group link. It ends like abc-1234-56."); }}>
    <input className="field" aria-label="Group link" placeholder="Paste a group link to join" value={link} onChange={e => setLink(e.target.value)} required />
    <button className="secondary-btn">Open group</button><span role="alert" className="muted">{msg}</span></form>;
}

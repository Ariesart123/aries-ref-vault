"use client";
export default function Tabs({ main }: { main: boolean }) {
  return <nav className="tabs"><a href="/home">Home</a><a href="/me">My videos</a>{main && <a href="/">Main vault</a>}<a href="/home#groups">Groups</a>
    <button onClick={async () => { await fetch("/api/session", { method: "DELETE" }); location.assign("/login"); }}>Sign out</button></nav>;
}

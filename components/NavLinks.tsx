"use client";
import { usePathname } from "next/navigation";
export default function NavLinks({ email, admin, main }: { email: string; admin: boolean; main: boolean }) {
  const path = usePathname();
  const links = [["/home", "Home"], ["/me", "My videos"], ...(main ? [["/", "Main vault"]] : []), ["/home#groups", "Groups"], ...(admin ? [["/admin", "Site control"]] : [])];
  return <nav className="tabs">{links.map(([href, label]) => <a key={href} href={href} aria-current={href === path ? "page" : undefined}>{label}</a>)}
    <span className="muted">{email}</span>
    <button onClick={async () => { await fetch("/api/session", { method: "DELETE" }); location.assign("/login"); }}>Sign out</button></nav>;
}

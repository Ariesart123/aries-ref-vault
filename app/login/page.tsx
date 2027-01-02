"use client";
import { useEffect, useState } from "react";
import { initializeApp, getApps } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, browserPopupRedirectResolver, inMemoryPersistence, initializeAuth } from "firebase/auth";

const firebaseAuth = () => {
  if (getApps().length) return getAuth(getApps()[0]);
  const app = initializeApp({ apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY, authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID, appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID });
  return initializeAuth(app, { persistence: inMemoryPersistence, popupRedirectResolver: browserPopupRedirectResolver });
};

export default function Login() {
  const [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  useEffect(() => {
    const back = () => setTimeout(() => setBusy(false), 1500);
    window.addEventListener("focus", back);
    return () => window.removeEventListener("focus", back);
  }, []);
  async function signIn() {
    setBusy(true); setMsg("");
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const { user } = await signInWithPopup(firebaseAuth(), provider);
      const r = await fetch("/api/session", { method: "POST", body: JSON.stringify({ idToken: await user.getIdToken(true) }) });
      if (r.ok) { const next = new URLSearchParams(location.search).get("next") ?? ""; return location.assign(/^\/[\w-]+$/.test(next) ? next : "/home"); }
      setMsg((await r.json()).error);
    } catch (err) {
      const c = (err as { code?: string }).code ?? "network error";
      if (c !== "auth/cancelled-popup-request")
        setMsg(c === "auth/popup-closed-by-user" ? "Sign-in cancelled." : c === "auth/popup-blocked" ? "Your browser blocked the Google window. Allow pop-ups and try again." : `Sign in failed (${c}). Please try again.`);
    }
    setBusy(false);
  }
  return <main className="login"><div className="panel">
    <div className="mark" aria-hidden="true">▶</div>
    <h1>Aries Ref Vault</h1>
    <p className="text-zinc-300">Save, study and share YouTube references for video editing and motion design.</p>
    <ul className="space-y-2 text-left text-sm text-zinc-300">
      <li><b>My videos:</b> your private collection, open to any Google account.</li>
      <li><b>Groups:</b> collect references with your team. Join by link, once the group admin approves.</li>
      <li><b>Main vault:</b> the curated library. Sign in, then request access. Aries, the site admin, reviews requests, with no fixed response time. The request sends only your Google email.</li>
    </ul>
    <button className="primary" onClick={signIn}>{busy ? "Waiting for Google… tap to retry" : "Continue with Google"}</button>
    <p role="alert" className="text-sm text-red-300">{msg}</p>
  <p className="text-xs text-zinc-400">Run by Aries · <a href="/privacy">Privacy and terms</a></p>
  </div></main>;
}

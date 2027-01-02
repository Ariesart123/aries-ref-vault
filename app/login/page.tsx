"use client";
import { useState } from "react";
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
  async function signIn() {
    setBusy(true); setMsg("");
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const { user } = await signInWithPopup(firebaseAuth(), provider);
      const r = await fetch("/api/session", { method: "POST", body: JSON.stringify({ idToken: await user.getIdToken(true) }) });
      if (r.ok) { const next = new URLSearchParams(location.search).get("next") ?? ""; return location.assign(/^\/[\w-]+$/.test(next) ? next : "/home"); }
      setMsg((await r.json()).error);
    } catch (err) { setMsg(`Sign in failed (${(err as { code?: string }).code ?? "network error"}).`); }
    setBusy(false);
  }
  return <main className="login"><div className="panel">
    <div className="mark" aria-hidden="true">▶</div>
    <h1>Aries Ref Vault</h1>
    <p className="text-zinc-400">Sign in with your invited Google account</p>
    <button className="primary" disabled={busy} onClick={signIn}>{busy ? "Please wait…" : "Continue with Google"}</button>
    <p role="alert" className="text-sm text-red-300">{msg}</p>
  </div></main>;
}

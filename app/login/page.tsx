"use client";
import { useState } from "react";
import { initializeApp, getApps } from "firebase/app";
import { getAuth, inMemoryPersistence, setPersistence, signInWithEmailAndPassword } from "firebase/auth";
export default function Login() {
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMsg("");
    const f = new FormData(e.currentTarget);
    try {
      const app = getApps()[0] ?? initializeApp({ apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY, authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID, appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID });
      const auth = getAuth(app); await setPersistence(auth, inMemoryPersistence);
      const { user } = await signInWithEmailAndPassword(auth, String(f.get("email")), String(f.get("password")));
      const r = await fetch("/api/session", { method: "POST", body: JSON.stringify({ idToken: await user.getIdToken(true) }) });
      if (r.ok) return location.assign("/");
      setMsg((await r.json()).error);
    } catch (err) { setMsg(`Sign in failed (${(err as { code?: string }).code ?? "network error"}).`); }
    setBusy(false);
  }
  return <main className="max-w-sm! pt-28!"><h1>Aries Ref Vault</h1><form onSubmit={submit} className="space-y-3">
    <input name="email" type="email" placeholder="Email" required /><input name="password" type="password" placeholder="Password" required />
    <button disabled={busy}>Sign in</button><p role="alert">{msg}</p></form></main>;
}

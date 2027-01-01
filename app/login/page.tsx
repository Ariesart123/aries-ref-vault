"use client";
import { useRef, useState } from "react";
import { initializeApp, getApps } from "firebase/app";
import { getAuth, inMemoryPersistence, setPersistence, signInWithPhoneNumber, RecaptchaVerifier, type ConfirmationResult } from "firebase/auth";

const firebaseAuth = () => getAuth(getApps()[0] ?? initializeApp({ apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY, authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID, appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID }));

export default function Login() {
  const [phone, setPhone] = useState(""), [code, setCode] = useState(""), [sent, setSent] = useState(false);
  const [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const result = useRef<ConfirmationResult | null>(null);
  const captcha = useRef<RecaptchaVerifier | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg("");
    try {
      const auth = firebaseAuth();
      if (!sent) {
        await setPersistence(auth, inMemoryPersistence);
        captcha.current ??= new RecaptchaVerifier(auth, "captcha", { size: "invisible" });
        result.current = await signInWithPhoneNumber(auth, `+91${phone}`, captcha.current);
        setSent(true);
      } else {
        const { user } = await result.current!.confirm(code);
        const r = await fetch("/api/session", { method: "POST", body: JSON.stringify({ idToken: await user.getIdToken(true) }) });
        if (r.ok) return location.assign("/");
        setMsg((await r.json()).error);
      }
    } catch (err) {
      const c = (err as { code?: string }).code ?? "network error";
      setMsg(c === "auth/invalid-verification-code" ? "That code is wrong. Check the SMS and try again."
        : c === "auth/too-many-requests" ? "Too many attempts. Try again later." : `Could not continue (${c}).`);
      if (!sent) { captcha.current?.clear(); captcha.current = null; }
    }
    setBusy(false);
  }

  return <main className="login"><div className="panel">
    <div className="mark" aria-hidden="true">▶</div>
    <h1>Aries Ref Vault</h1>
    <p className="text-zinc-400">{sent ? `Enter the 6-digit code sent to +91 ${phone}` : "Sign in with your invited mobile number"}</p>
    <form onSubmit={submit} className="space-y-4">
      {!sent
        ? <label className="phone"><span>+91</span><input aria-label="Mobile number" inputMode="numeric" autoComplete="tel-national" placeholder="98765 43210" pattern="\d{10}" maxLength={10} required value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, ""))} /></label>
        : <input className="otp" aria-label="OTP" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} required autoFocus value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ""))} />}
      <button className="primary" disabled={busy}>{busy ? "Please wait…" : sent ? "Verify code" : "Send code"}</button>
      {sent && <button type="button" className="w-full" onClick={() => { setSent(false); setCode(""); setMsg(""); captcha.current?.clear(); captcha.current = null; }}>Change number</button>}
      <p role="alert" className="text-sm text-red-300">{msg}</p>
    </form>
    <div id="captcha" />
  </div></main>;
}

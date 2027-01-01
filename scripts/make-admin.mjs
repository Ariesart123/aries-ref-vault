import { cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
const email = process.argv[2];
if (!email) throw new Error("Usage: npm run make-admin -- you@example.com");
const e = process.env;
const a = getAuth(initializeApp({ credential: cert({ projectId: e.FIREBASE_PROJECT_ID, clientEmail: e.FIREBASE_CLIENT_EMAIL, privateKey: e.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n") }) }));
const user = await a.getUserByEmail(email);
await a.setCustomUserClaims(user.uid, { role: "admin" });
console.log("Admin role set for", email);

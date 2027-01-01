import { cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const phone = (process.argv[2] ?? "").replace(/\D/g, "").slice(-10);
if (phone.length !== 10) throw new Error("Usage: node --env-file=.env.local scripts/set-admin-phone.mjs 9876543210");
const e = process.env;
const auth = getAuth(initializeApp({ credential: cert({ projectId: e.FIREBASE_PROJECT_ID, clientEmail: e.FIREBASE_CLIENT_EMAIL, privateKey: e.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n") }) }));
const uid = "CJS0sNlSnuRu169tGDBxTkHGsSG2";
await auth.updateUser(uid, { phoneNumber: `+91${phone}`, disabled: false });
await auth.setCustomUserClaims(uid, { role: "admin" });
console.log("Admin phone set");

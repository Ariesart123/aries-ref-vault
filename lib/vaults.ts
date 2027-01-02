import { getFirestore } from "firebase-admin/firestore";
import { adminAuth, currentUser } from "./server";
export type Vault = { name: string; photo: string; owner: string; members: string[]; requests: string[]; personal?: boolean };
export const db = () => { adminAuth(); return getFirestore(); };
export async function me() {
  const u = await currentUser();
  if (!u?.email) throw new Error("Sign in again");
  return u as typeof u & { email: string };
}
export async function load(id: string) {
  const ref = db().collection("vaults").doc(id);
  return { ref, vault: (await ref.get()).data() as Vault | undefined };
}

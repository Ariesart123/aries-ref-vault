import { JWT } from "google-auth-library";
import { env, privateKey } from "./server";
import { videoId, type Ref } from "./video";

let cache: { at: number; rows: string[][] } | null = null;
async function call<T>(path: string, method = "GET", data?: unknown) {
  const client = new JWT({ email: env("GOOGLE_SERVICE_ACCOUNT_EMAIL"), key: privateKey("GOOGLE_PRIVATE_KEY"),
    scopes: ["https://www.googleapis.com/auth/spreadsheets"] });
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${env("GOOGLE_SHEETS_SPREADSHEET_ID")}/values/${path}`;
  return (await client.request<T>({ url, method: method as "GET", data })).data;
}
async function rows(fresh = false) {
  if (!fresh && cache && Date.now() - cache.at < 60_000) return cache.rows;
  const d = await call<{ values?: string[][] }>("References!A2:H");
  cache = { at: Date.now(), rows: d.values ?? [] };
  return cache.rows;
}
export async function listRefs(): Promise<Ref[]> {
  return (await rows()).flatMap(([id, title, url, , category, tags, description, added]) => {
    const vid = videoId(url ?? "");
    return id && title && vid ? [{ id, title, url, videoId: vid, category: category || "Other",
      tags: (tags || "").split(",").map(t => t.trim()).filter(Boolean), description: description || "", added: added || "" }] : [];
  }).reverse();
}
export async function saveRef(id: string | undefined, f: string[]) {
  const all = await rows(true);
  const i = id ? all.findIndex(r => r[0] === id) : -1;
  if (id && i < 0) return false;
  const [title, url, vid, category, tags, description] = f;
  const values = [[id ?? crypto.randomUUID(), title, url, vid, category, tags, description, i < 0 ? new Date().toISOString() : all[i][7]]];
  if (i < 0) await call("References!A:H:append?valueInputOption=RAW", "POST", { values });
  else await call(`References!A${i + 2}:H${i + 2}?valueInputOption=RAW`, "PUT", { values });
  cache = null;
  return true;
}
export async function deleteRef(id: string) {
  const i = (await rows(true)).findIndex(r => r[0] === id);
  if (i >= 0) await call(`References!A${i + 2}:H${i + 2}:clear`, "POST");
  cache = null;
}
export async function getLogo() {
  return (await call<{ values?: string[][] }>("References!J1")).values?.[0]?.[0] ?? "";
}
export async function setLogo(logo: string) {
  await call("References!J1?valueInputOption=RAW", "PUT", { values: [[logo]] });
}

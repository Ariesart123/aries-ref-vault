export type Ref = { id: string; title: string; url: string; videoId: string; category: string; tags: string[]; description: string; added: string };
export function videoId(raw: string) {
  try {
    const u = new URL(raw.trim()); const h = u.hostname.replace(/^(www|m)\./, "");
    const id = h === "youtu.be" ? u.pathname.slice(1) : h === "youtube.com"
      ? u.searchParams.get("v") ?? u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1] : null;
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch { return null; }
}

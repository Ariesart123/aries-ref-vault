import { fail, guard } from "@/lib/server";
import { deleteRef, saveRef } from "@/lib/sheets";
import { videoId } from "@/lib/video";
export async function POST(r: Request) {
  const no = await guard(r, true); if (no) return no;
  try {
    const b = await r.json(); const s = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);
    const title = s(b.title, 200), url = s(b.url, 300), vid = videoId(url);
    if (!title || !vid) return fail("Add a title and a valid YouTube link.", 400);
    const ok = await saveRef(b.id ? String(b.id) : undefined, [title, url, vid, s(b.category, 60), s(b.tags, 300), s(b.description, 2000)]);
    return ok ? Response.json({ ok }) : fail("Reference not found", 404);
  } catch (e) { console.error("Save failed:", (e as Error).message); return fail("Could not save to Google Sheets.", 502); }
}
export async function DELETE(r: Request) {
  const no = await guard(r, true); if (no) return no;
  try { await deleteRef(String((await r.json()).id)); return Response.json({ ok: true }); }
  catch (e) { console.error("Delete failed:", (e as Error).message); return fail("Could not delete.", 502); }
}

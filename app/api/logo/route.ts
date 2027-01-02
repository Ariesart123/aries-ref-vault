import { fail, guard } from "@/lib/server";
import { setLogo } from "@/lib/sheets";
export async function POST(r: Request) {
  const no = await guard(r, true); if (no) return no;
  try {
    const logo = String((await r.json()).logo ?? "");
    if (!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(logo) || logo.length > 49000) return fail("That image is too detailed. Try a simpler logo.", 400);
    await setLogo(logo);
    return Response.json({ ok: true });
  } catch (e) { console.error("Logo save failed:", (e as Error).message); return fail("Could not save the logo.", 502); }
}

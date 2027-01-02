import { redirect } from "next/navigation";
import Library from "@/components/Library";
import { currentUser } from "@/lib/server";
import { getLogo, listRefs } from "@/lib/sheets";
export default async function Page() {
  const u = await currentUser(); if (!u) redirect("/login"); if (u.role === "guest") redirect("/home");
  return <Library logo={await getLogo()} refs={await listRefs()} admin={u.role === "admin"} />;
}

export const metadata = { title: "Main vault | Aries Ref Vault" };

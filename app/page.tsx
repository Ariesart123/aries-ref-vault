import { redirect } from "next/navigation";
import Library from "@/components/Library";
import { currentUser } from "@/lib/server";
import { listRefs } from "@/lib/sheets";
export default async function Page() {
  const u = await currentUser(); if (!u) redirect("/login");
  return <Library refs={await listRefs()} admin={u.role === "admin"} />;
}

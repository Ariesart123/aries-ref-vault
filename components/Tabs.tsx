import NavLinks from "./NavLinks";
import { currentUser } from "@/lib/server";
export default async function Tabs() {
  const u = await currentUser();
  return u && <NavLinks email={u.email ?? ""} admin={u.role === "admin"} main={u.role !== "guest"} />;
}

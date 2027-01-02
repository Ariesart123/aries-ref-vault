import { notFound, redirect } from "next/navigation";
import "@/app/vault.css";
import Group from "@/components/Group";
import Tabs from "@/components/Tabs";
import { currentUser } from "@/lib/server";
import { load } from "@/lib/vaults";
import type { Ref } from "@/lib/video";
import { requestAccess } from "../groups/actions";
export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (code !== "me" && !/^[a-z]{3}-\d{4}-\d{2}$/.test(code)) notFound();
  const u = await currentUser(); if (!u?.email) redirect(`/login?next=/${code}`);
  const id = code === "me" ? `me-${u.uid}` : code;
  let { ref, vault } = await load(id);
  if (!vault && code === "me") { vault = { name: "My videos", photo: "", owner: u.email, members: [u.email], requests: [], personal: true }; await ref.set(vault); }
  if (!vault) notFound();
  const tabs = <Tabs main={u.role !== "guest"} />;
  if (!vault.members.includes(u.email)) return <div className="app solo"><main className="main">{tabs}<h1 className="heading">You don’t have access</h1>
    {vault.requests.includes(u.email) ? <p>Request sent. Wait for the group admin to approve it.</p>
      : <form action={requestAccess.bind(null, id)}><button className="primary-btn">Request access</button></form>}</main></div>;
  const videos = (await ref.collection("videos").orderBy("added", "desc").get()).docs.map(d => ({ id: d.id, ...d.data() }) as Ref);
  const owner = vault.owner === u.email;
  return <div className="app solo"><main className="main">{tabs}
    <Group id={id} vault={{ ...vault, name: vault.personal ? "My videos" : vault.name, requests: owner ? vault.requests : [] }} videos={videos} owner={owner} />
  </main></div>;
}

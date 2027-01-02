"use client";
import { deleteAccount } from "@/app/groups/actions";
export default function DeleteAccount() {
  return <p style={{ marginTop: 40 }}><button className="secondary-btn" onClick={async () => {
    if (!confirm("Permanently delete your account and private videos?")) return;
    const problem = await deleteAccount();
    if (problem) alert(problem);
  }}>Delete my account</button></p>;
}

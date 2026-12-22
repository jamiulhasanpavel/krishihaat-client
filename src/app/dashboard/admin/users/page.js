"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    apiFetch("/api/admin/users", { auth: true, signal: controller.signal })
      .then((data) => setUsers(data?.items || data || []))
      .catch((fetchError) => {
        if (fetchError.name !== "AbortError") setError(fetchError.message);
      })
      .finally(() => setIsLoading(false));
    return () => controller.abort();
  }, []);

  async function setVerification(user, isVerified) {
    setBusyId(user.id);
    try {
      await apiFetch(`/api/admin/users/${encodeURIComponent(user.id)}/verify`, {
        auth: true,
        method: "PATCH",
        body: JSON.stringify({ isVerified }),
      });
      setUsers((current) => current.map((item) => item.id === user.id ? { ...item, isVerified } : item));
      toast.success(isVerified ? "Operator verified." : "Operator verification removed.");
    } catch (actionError) {
      toast.error(actionError.message);
    } finally {
      setBusyId("");
    }
  }

  const visible = users.filter((user) => filter === "all" || user.role === filter);
  return (
    <div className="container-shell py-8 sm:py-12">
      <p className="eyebrow">Marketplace administration</p>
      <h1 className="section-title mt-3">Manage users</h1>
      <div className="mt-7 flex flex-wrap gap-2">
        {["all", "user", "operator", "admin"].map((role) => (
          <button key={role} type="button" onClick={() => setFilter(role)} className={`rounded-full px-4 py-2 text-sm font-bold ${filter === role ? "bg-[#174f38] text-white" : "border border-[#174f38]/15 text-[#174f38]"}`}>
            {role === "all" ? "All" : role[0].toUpperCase() + role.slice(1)}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mt-5 rounded-xl bg-[#fff7e6] p-4 text-sm text-[#765b22]">{error}</p>}
      <div className="mt-5 overflow-x-auto rounded-[24px] border border-[#174f38]/10 bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead><tr className="border-b border-[#174f38]/10 bg-[#fbfcf8] text-xs uppercase text-[#68766d]"><th className="p-4">User</th><th className="p-4">Role</th><th className="p-4">District</th><th className="p-4">Joined</th><th className="p-4">Verification</th></tr></thead>
          <tbody>{visible.map((user) => (
            <tr key={user.id} className="border-b border-[#174f38]/10">
              <td className="p-4"><p className="font-bold text-[#174f38]">{user.name}</p><p className="text-xs text-[#68766d]">{user.email}</p></td>
              <td className="p-4 capitalize">{user.role}</td><td className="p-4">{user.district || "—"}</td>
              <td className="p-4">{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}</td>
              <td className="p-4">
                {user.role === "operator" ? (
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-3 py-1.5 text-xs font-black ${user.isVerified ? "bg-[#edf4e9] text-[#174f38]" : "bg-[#fff7e6] text-[#765b22]"}`}>
                      {user.isVerified ? "Verified" : "Pending"}
                    </span>
                    <button
                      type="button"
                      disabled={busyId === user.id}
                      onClick={() => setVerification(user, !user.isVerified)}
                      className="rounded-full border border-[#174f38]/15 px-3 py-2 text-xs font-black text-[#174f38] disabled:opacity-50"
                    >
                      {busyId === user.id ? "Saving…" : user.isVerified ? "Unverify" : "Verify"}
                    </button>
                  </div>
                ) : "—"}
              </td>
            </tr>
          ))}</tbody>
        </table>
        {isLoading && <p role="status" className="p-8 text-center text-sm text-[#68766d]">Loading users...</p>}
        {!isLoading && !error && visible.length === 0 && <p className="p-8 text-center text-sm text-[#68766d]">No users match this filter.</p>}
      </div>
    </div>
  );
}

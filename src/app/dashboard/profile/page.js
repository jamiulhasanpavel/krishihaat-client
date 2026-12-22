"use client";

import { useState } from "react";
import { toast } from "sonner";
import { BANGLADESH_DISTRICTS } from "@/constants/districts";
import { authClient } from "@/lib/auth-client";

export default function ProfilePage() {
  const { data: session, isPending, refetch } = authClient.useSession();
  const [isSaving, setIsSaving] = useState(false);

  if (isPending || !session) {
    return <div className="container-shell py-12"><p role="status" className="text-sm font-bold text-[#174f38]">Loading profile...</p></div>;
  }

  async function saveProfile(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setIsSaving(true);
    try {
      const result = await authClient.updateUser({
        name: String(data.get("name") || "").trim(),
        image: String(data.get("image") || "").trim(),
        phone: String(data.get("phone") || "").trim(),
        district: String(data.get("district") || "").trim(),
        address: String(data.get("address") || "").trim(),
        farmName: session.user.role === "operator"
          ? String(data.get("farmName") || "").trim()
          : "",
      });
      if (result.error) throw new Error(result.error.message || "Profile update failed.");
      await refetch();
      toast.success("Profile updated.");
      routerRefresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Profile update failed.");
    } finally {
      setIsSaving(false);
    }
  }

  function routerRefresh() {
    window.dispatchEvent(new Event("focus"));
  }

  return (
    <div className="container-shell py-8 sm:py-12">
      <p className="eyebrow">Account settings</p>
      <h1 className="section-title mt-3">Your profile</h1>
      <form onSubmit={saveProfile} className="mt-7 max-w-3xl rounded-[24px] border border-[#174f38]/10 bg-white p-6 sm:p-8">
        <div className="grid gap-5 md:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-[#1b2820]">Name</span>
            <input name="name" defaultValue={session.user.name || ""} required className="h-12 w-full rounded-xl border border-[#174f38]/15 px-4" />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-[#1b2820]">Email</span>
            <input value={session.user.email || ""} readOnly className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#f7f9f4] px-4 text-[#68766d]" />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-[#1b2820]">Photo URL</span>
            <input name="image" defaultValue={session.user.image || ""} type="url" className="h-12 w-full rounded-xl border border-[#174f38]/15 px-4" />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-[#1b2820]">Phone</span>
            <input name="phone" defaultValue={session.user.phone || ""} className="h-12 w-full rounded-xl border border-[#174f38]/15 px-4" />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-[#1b2820]">District</span>
            <select name="district" defaultValue={session.user.district || ""} className="h-12 w-full rounded-xl border border-[#174f38]/15 px-4">
              <option value="">Choose district</option>
              {BANGLADESH_DISTRICTS.map((district) => <option key={district}>{district}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-[#1b2820]">Role</span>
            <input value={session.user.role || "user"} readOnly className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#f7f9f4] px-4 text-[#68766d]" />
          </label>
          {session.user.role === "operator" && (
            <label className="block md:col-span-2">
              <span className="mb-2 block text-sm font-bold text-[#1b2820]">Farm / group name</span>
              <input name="farmName" defaultValue={session.user.farmName || ""} className="h-12 w-full rounded-xl border border-[#174f38]/15 px-4" />
            </label>
          )}
          <label className="block md:col-span-2">
            <span className="mb-2 block text-sm font-bold text-[#1b2820]">Address</span>
            <textarea name="address" defaultValue={session.user.address || ""} rows={3} className="w-full rounded-xl border border-[#174f38]/15 px-4 py-3" />
          </label>
        </div>
        <button type="submit" disabled={isSaving} className="btn-primary mt-6 disabled:opacity-60">
          {isSaving ? "Saving..." : "Save profile"}
        </button>
      </form>
    </div>
  );
}

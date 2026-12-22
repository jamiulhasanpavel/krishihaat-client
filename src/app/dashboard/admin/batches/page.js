"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

export default function AdminBatchesPage() {
  const [batches, setBatches] = useState([]);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    apiFetch("/api/admin/batches", { auth: true, signal: controller.signal })
      .then((data) => setBatches(data?.items || data || []))
      .catch((fetchError) => {
        if (fetchError.name !== "AbortError") setError(fetchError.message);
      });
    return () => controller.abort();
  }, []);

  const visible = batches.filter((batch) => filter === "all" || batch.status === filter);
  return (
    <div className="container-shell py-8 sm:py-12">
      <p className="eyebrow">Marketplace administration</p><h1 className="section-title mt-3">All harvest batches</h1>
      <div className="mt-7 flex flex-wrap gap-2">{["all", "open", "dispatched", "delivered", "cancelled"].map((status) => <button key={status} type="button" onClick={() => setFilter(status)} className={`rounded-full px-4 py-2 text-sm font-bold ${filter === status ? "bg-[#174f38] text-white" : "border border-[#174f38]/15 text-[#174f38]"}`}>{status[0].toUpperCase() + status.slice(1)}</button>)}</div>
      {error && <p role="alert" className="mt-5 rounded-xl bg-[#fff7e6] p-4 text-sm text-[#765b22]">{error}</p>}
      <div className="mt-5 overflow-x-auto rounded-[24px] border border-[#174f38]/10 bg-white">
        <table className="w-full min-w-[760px] text-left text-sm"><thead><tr className="border-b border-[#174f38]/10 bg-[#fbfcf8] text-xs uppercase text-[#68766d]"><th className="p-4">Batch</th><th className="p-4">Operator</th><th className="p-4">Crop</th><th className="p-4">Harvest</th><th className="p-4">Sold / Total</th><th className="p-4">Status</th></tr></thead><tbody>{visible.map((batch) => <tr key={batch.id} className="border-b border-[#174f38]/10"><td className="p-4 font-bold text-[#174f38]">{batch.title}</td><td className="p-4">{batch.operatorName || batch.operatorEmail}</td><td className="p-4">{batch.cropName}</td><td className="p-4">{batch.harvestDate}</td><td className="p-4">{Number(batch.totalKg || 0) - Number(batch.availableKg || 0)} / {batch.totalKg} kg</td><td className="p-4 capitalize">{batch.status}</td></tr>)}</tbody></table>
        {!error && visible.length === 0 && <p className="p-8 text-center text-sm text-[#68766d]">No batches match this filter.</p>}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState([]);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    apiFetch("/api/admin/payments", { auth: true, signal: controller.signal })
      .then((data) => setPayments(data?.items || data || []))
      .catch((fetchError) => {
        if (fetchError.name !== "AbortError") setError(fetchError.message);
      });
    return () => controller.abort();
  }, []);

  const visible = payments.filter((payment) => filter === "all" || payment.status === filter);
  const revenue = payments.filter((payment) => payment.status === "VALID").reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  return (
    <div className="container-shell py-8 sm:py-12">
      <p className="eyebrow">Marketplace administration</p><h1 className="section-title mt-3">Transactions</h1>
      <div className="mt-7 rounded-[20px] bg-[#174f38] p-5 text-white"><p className="text-sm text-[#dce8df]">Valid revenue</p><p className="mt-2 text-3xl font-black">৳{revenue.toLocaleString("en-US")}</p></div>
      <div className="mt-5 flex flex-wrap gap-2">{["all", "VALID", "FAILED", "CANCELLED"].map((status) => <button key={status} type="button" onClick={() => setFilter(status)} className={`rounded-full px-4 py-2 text-sm font-bold ${filter === status ? "bg-[#174f38] text-white" : "border border-[#174f38]/15 text-[#174f38]"}`}>{status === "all" ? "All" : status}</button>)}</div>
      {error && <p role="alert" className="mt-5 rounded-xl bg-[#fff7e6] p-4 text-sm text-[#765b22]">{error}</p>}
      <div className="mt-5 overflow-x-auto rounded-[24px] border border-[#174f38]/10 bg-white">
        <table className="w-full min-w-[900px] text-left text-sm"><thead><tr className="border-b border-[#174f38]/10 bg-[#fbfcf8] text-xs uppercase text-[#68766d]"><th className="p-4">Transaction</th><th className="p-4">Buyer</th><th className="p-4">Operator</th><th className="p-4">Crop</th><th className="p-4">Amount</th><th className="p-4">Method</th><th className="p-4">Status</th><th className="p-4">Date</th></tr></thead><tbody>{visible.map((payment) => <tr key={payment.id} className="border-b border-[#174f38]/10"><td className="p-4 font-bold text-[#174f38]">{payment.tranId}</td><td className="p-4">{payment.buyerEmail}</td><td className="p-4">{payment.operatorEmail}</td><td className="p-4">{payment.cropName}</td><td className="p-4">৳{payment.amount}</td><td className="p-4">{payment.cardType || "—"}</td><td className="p-4">{payment.status}</td><td className="p-4">{payment.createdAt ? new Date(payment.createdAt).toLocaleDateString() : "—"}</td></tr>)}</tbody></table>
        {!error && visible.length === 0 && <p className="p-8 text-center text-sm text-[#68766d]">No transactions match this filter.</p>}
      </div>
    </div>
  );
}

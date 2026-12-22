"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiFetch } from "@/lib/api";

export default function OperatorBatchOrdersPage() {
  const { batchId } = useParams();
  const [orders, setOrders] = useState([]);
  const [batch, setBatch] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      apiFetch(`/api/batches/${batchId}`, { signal: controller.signal }),
      apiFetch(`/api/operator/orders?batchId=${encodeURIComponent(batchId)}&limit=100`, { auth: true, signal: controller.signal }),
    ]).then(([batchData, orderData]) => {
      setBatch(batchData);
      setOrders(orderData?.items || []);
    }).catch((fetchError) => {
      if (fetchError.name !== "AbortError") setError(fetchError.message);
    }).finally(() => setIsLoading(false));
    return () => controller.abort();
  }, [batchId]);

  const totalKg = orders.reduce((sum, order) => sum + Number(order.quantityKg || 0), 0);
  const revenue = orders.filter((order) => order.paymentStatus === "paid").reduce((sum, order) => sum + Number(order.total || 0), 0);

  return (
    <div className="container-shell py-8 sm:py-12">
      <p className="eyebrow">Batch orders</p>
      <h1 className="section-title mt-3">{batch?.title || "Harvest batch"}</h1>
      {error && <p role="alert" className="mt-5 rounded-xl bg-[#fff7e6] p-4 text-sm text-[#765b22]">{error}</p>}
      <div className="mt-7 grid gap-4 sm:grid-cols-4">
        {[["Orders", orders.length], ["Kg sold", `${totalKg} kg`], ["Kg left", `${batch?.availableKg ?? "—"} kg`], ["Revenue", `৳${revenue.toLocaleString("en-US")}`]].map(([label, value]) => (
          <article key={label} className="rounded-[20px] border border-[#174f38]/10 bg-white p-5">
            <p className="text-sm font-bold text-[#68766d]">{label}</p><p className="mt-2 text-2xl font-black text-[#174f38]">{isLoading ? "…" : value}</p>
          </article>
        ))}
      </div>
      <div className="mt-7 overflow-x-auto rounded-[24px] border border-[#174f38]/10 bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead><tr className="border-b border-[#174f38]/10 bg-[#fbfcf8] text-xs uppercase text-[#68766d]"><th className="p-4">Buyer</th><th className="p-4">Phone</th><th className="p-4">District</th><th className="p-4">Quantity</th><th className="p-4">Amount</th><th className="p-4">Status</th></tr></thead>
          <tbody>{orders.map((order) => <tr key={order.id} className="border-b border-[#174f38]/10"><td className="p-4 font-bold text-[#174f38]">{order.buyerName}</td><td className="p-4">{order.phone}</td><td className="p-4">{order.deliveryDistrict || "—"}</td><td className="p-4">{order.quantityKg} kg</td><td className="p-4">৳{order.total}</td><td className="p-4">{order.status} · {order.paymentStatus}</td></tr>)}</tbody>
        </table>
        {!isLoading && orders.length === 0 && <p className="p-8 text-center text-sm text-[#68766d]">No orders have been placed for this batch.</p>}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck, PackageCheck, ShoppingBasket, Sprout } from "lucide-react";
import { apiFetch } from "@/lib/api";

const operatorStats = [
  { key: "active", label: "Active batches", icon: PackageCheck },
  { key: "stock", label: "Available stock", icon: Sprout },
  { key: "orders", label: "Pre-orders received", icon: ShoppingBasket },
];

export default function OperatorDashboardPage() {
  const [batches, setBatches] = useState([]);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      apiFetch("/api/operator/batches?limit=100", { auth: true, signal: controller.signal }),
      apiFetch("/api/operator/orders?limit=100", { auth: true, signal: controller.signal }),
    ])
      .then(([batchData, orderData]) => {
        setBatches(batchData?.items || []);
        setOrders(orderData?.items || []);
      })
      .catch((fetchError) => {
        if (fetchError.name !== "AbortError") setError(fetchError.message);
      })
      .finally(() => setIsLoading(false));

    return () => controller.abort();
  }, []);

  const stats = {
    active: batches.filter((batch) => ["open", "ready", "dispatched"].includes(batch.status)).length,
    stock: batches.reduce((total, batch) => total + batch.availableKg, 0),
    orders: orders.length,
  };

  return (
    <div className="container-shell py-8 sm:py-12">
      <div className="flex flex-col justify-between gap-6 rounded-[24px] bg-[#174f38] p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="eyebrow !text-[#f7cf78]">Farmer / operator workspace</p>
          <h1 className="mt-3 text-3xl font-black sm:text-4xl">Operator overview</h1>
          <p className="mt-3 max-w-xl leading-7 text-[#dce8df]">
            Keep track of your harvest batches, available stock, and buyer reservations.
          </p>
        </div>
        <Link href="/dashboard/operator/batches" className="btn-primary shrink-0">
          Manage batches <ArrowRight size={18} />
        </Link>
      </div>

      <section aria-labelledby="verification-heading" className="mt-7 flex flex-col gap-4 rounded-[20px] border border-[#e7c96b]/50 bg-[#fff9e8] p-5 sm:flex-row sm:items-start sm:p-6">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-[#9b7412]">
          <BadgeCheck size={22} />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="verification-heading" className="text-lg font-black text-[#765b22]">Operator verification</h2>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#174f38]">Approved</span>
          </div>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[#765b22]">
            Your operator account has been verified. Published harvests and customer reservations are connected to the marketplace.
          </p>
        </div>
      </section>

      {error && (
        <p role="alert" className="mt-6 rounded-xl bg-[#fff7e6] p-4 text-sm text-[#765b22]">
          Could not load operator data: {error}
        </p>
      )}

      <div className="mt-7 grid gap-4 md:grid-cols-3">
        {operatorStats.map(({ key, label, icon: Icon }) => (
          <article key={label} className="rounded-[20px] border border-[#174f38]/10 bg-white p-5 shadow-[0_8px_24px_rgba(27,40,32,0.04)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-[#68766d]">{label}</p>
                <p className="mt-3 text-3xl font-black text-[#174f38]">
                  {isLoading ? "…" : key === "stock" ? `${stats[key].toLocaleString("en-US")} kg` : stats[key]}
                </p>
              </div>
              <span className="grid h-11 w-11 place-items-center rounded-full bg-[#edf4e9] text-[#2f7d4f]">
                <Icon size={20} />
              </span>
            </div>
            <p className="mt-4 text-xs leading-5 text-[#8a978e]">
              {key === "orders" ? "Reservations across your batches" : "From your saved batches"}
            </p>
          </article>
        ))}
      </div>

      <section className="mt-7 rounded-[24px] border border-[#174f38]/10 bg-white p-6 shadow-[0_8px_24px_rgba(27,40,32,0.04)] sm:p-8">
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Farm activity</p>
            <h2 className="mt-2 text-2xl font-black text-[#174f38]">Recent buyer orders</h2>
          </div>
          <Link href="/dashboard/operator/orders" className="inline-flex items-center gap-2 text-sm font-black text-[#174f38]">
            View all orders <ArrowRight size={17} />
          </Link>
        </div>
        {isLoading ? (
          <p role="status" className="mt-6 rounded-2xl bg-[#fbfcf8] p-8 text-center text-sm font-bold text-[#68766d]">
            Loading your farm activity...
          </p>
        ) : orders.length ? (
          <div className="mt-6 space-y-3">
            {orders.slice(0, 5).map((order) => (
              <article key={order.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#fbfcf8] p-4">
                <div>
                  <h3 className="font-black text-[#174f38]">{order.batch?.title || "Harvest order"}</h3>
                  <p className="mt-1 text-sm text-[#68766d]">{order.buyerName} · {order.quantityKg} kg</p>
                </div>
                <p className="text-sm font-bold capitalize text-[#174f38]">
                  {order.status.replaceAll("_", " ")} · ৳{order.total}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-[#174f38]/20 bg-[#fbfcf8] px-5 py-10 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#edf4e9] text-[#2f7d4f]">
              <Sprout size={24} />
            </span>
            <h3 className="mt-4 text-lg font-black text-[#174f38]">No buyer orders yet</h3>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[#68766d]">
              Orders from your published harvests will appear here.
            </p>
            <Link href="/dashboard/operator/batches" className="btn-primary mt-5">
              Manage batches <ArrowRight size={17} />
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}

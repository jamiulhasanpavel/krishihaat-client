"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock3, PackageCheck, ShoppingBasket, WalletCards } from "lucide-react";
import { apiFetch } from "@/lib/api";

const overviewCards = [
  { key: "active", label: "Active pre-orders", description: "Awaiting payment or fulfillment", icon: Clock3 },
  { key: "completed", label: "Completed orders", description: "Delivered harvests", icon: PackageCheck },
  { key: "spent", label: "Total paid", description: "Orders with completed payment", icon: WalletCards },
];

export default function BuyerDashboardPage() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    apiFetch("/api/orders?limit=100", { auth: true, signal: controller.signal })
      .then((data) => setOrders(data?.items || []))
      .catch((fetchError) => {
        if (fetchError.name !== "AbortError") setError(fetchError);
      })
      .finally(() => setIsLoading(false));

    return () => controller.abort();
  }, []);

  const stats = {
    active: orders.filter((order) => !["delivered", "payment_failed", "payment_cancelled"].includes(order.status)).length,
    completed: orders.filter((order) => order.status === "delivered").length,
    spent: orders
      .filter((order) => order.paymentStatus === "paid")
      .reduce((total, order) => total + order.total, 0),
  };

  return (
    <div className="container-shell py-8 sm:py-12">
      <div className="flex flex-col justify-between gap-6 rounded-[24px] bg-[#174f38] p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="eyebrow !text-[#f7cf78]">Buyer workspace</p>
          <h1 className="mt-3 text-3xl font-black sm:text-4xl">Your harvest overview</h1>
          <p className="mt-3 max-w-xl leading-7 text-[#dce8df]">
            Track pre-orders and explore fresh seasonal produce from local farmers.
          </p>
        </div>
        <Link href="/batches" className="btn-primary shrink-0">
          Browse harvests <ArrowRight size={18} />
        </Link>
      </div>

      <div className="mt-7 grid gap-4 md:grid-cols-3">
        {overviewCards.map(({ key, label, description, icon: Icon }) => (
          <article key={label} className="rounded-[20px] border border-[#174f38]/10 bg-white p-5 shadow-[0_8px_24px_rgba(27,40,32,0.04)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-[#68766d]">{label}</p>
                <p className="mt-3 text-3xl font-black text-[#174f38]">
                  {isLoading ? "…" : key === "spent" ? `৳${stats[key].toLocaleString("en-US")}` : stats[key]}
                </p>
              </div>
              <span className="grid h-11 w-11 place-items-center rounded-full bg-[#edf4e9] text-[#2f7d4f]">
                <Icon size={20} />
              </span>
            </div>
            <p className="mt-4 text-xs leading-5 text-[#8a978e]">{description}</p>
          </article>
        ))}
      </div>

      <section className="mt-7 rounded-[24px] border border-[#174f38]/10 bg-white p-6 shadow-[0_8px_24px_rgba(27,40,32,0.04)] sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Order activity</p>
            <h2 className="mt-2 text-2xl font-black text-[#174f38]">Recent pre-orders</h2>
          </div>
          <span className="rounded-full bg-[#edf4e9] px-3 py-1.5 text-xs font-bold text-[#174f38]">
          Live account data
          </span>
        </div>

        {error ? (
          <p role="alert" className="mt-6 rounded-2xl bg-[#fff7e6] p-5 text-sm text-[#765b22]">
          Could not load your orders: {error.message}{" "}
          {error.status === 401 && <Link href="/login" className="font-black underline">Sign in</Link>}
          </p>
        ) : isLoading ? (
          <p role="status" className="mt-6 rounded-2xl bg-[#fbfcf8] p-8 text-center text-sm font-bold text-[#68766d]">
          Loading your orders...
          </p>
        ) : orders.length ? (
          <div className="mt-6 space-y-3">
          {orders.slice(0, 5).map((order) => (
            <article key={order.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#fbfcf8] p-4">
              <div>
                <h3 className="font-black text-[#174f38]">{order.batch?.title || "Harvest order"}</h3>
                <p className="mt-1 text-sm text-[#68766d]">
                  {order.quantityKg} kg · {new Date(order.createdAt).toLocaleDateString()}
                </p>
              </div>
              <p className="font-black text-[#174f38]">৳{order.total} · {order.paymentStatus}</p>
            </article>
          ))}
          <Link href="/dashboard/user/orders" className="inline-flex items-center gap-2 pt-2 text-sm font-black text-[#174f38]">
            View all orders <ArrowRight size={17} />
          </Link>
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-[#174f38]/20 bg-[#fbfcf8] px-5 py-10 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#edf4e9] text-[#2f7d4f]">
            <ShoppingBasket size={24} />
          </span>
          <h3 className="mt-4 text-lg font-black text-[#174f38]">No pre-orders to show yet</h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#68766d]">
          Your harvest reservations will appear here after you place an order.
          </p>
          <Link href="/batches" className="btn-primary mt-6">
            Find a harvest <ArrowRight size={18} />
          </Link>
          </div>
        )}
      </section>
    </div>
  );
}

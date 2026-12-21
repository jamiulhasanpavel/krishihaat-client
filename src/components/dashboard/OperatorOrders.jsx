"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

function humanizeStatus(status) {
  return status ? status.replaceAll("_", " ") : "not available";
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function OperatorOrders() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    apiFetch("/api/operator/orders?limit=100", {
      auth: true,
      signal: controller.signal,
    })
      .then((data) => setOrders(data?.items || []))
      .catch((fetchError) => {
        if (fetchError.name !== "AbortError") setError(fetchError);
      })
      .finally(() => setIsLoading(false));

    return () => controller.abort();
  }, []);

  return (
    <div className="container-shell py-8 sm:py-12">
      <p className="eyebrow">Farmer / operator workspace</p>
      <h1 className="section-title mt-3">Buyer orders</h1>
      <p className="mt-4 max-w-2xl leading-7 text-[#68766d]">
        Review reservations placed on your harvest batches and prepare deliveries.
      </p>

      {error && (
        <p role="alert" className="mt-6 rounded-xl bg-[#fff7e6] p-4 text-sm leading-6 text-[#765b22]">
          Could not load buyer orders: {error.message}
          {error.status === 401 && <> <Link href="/login" className="font-black underline">Sign in</Link></>}
        </p>
      )}

      <section aria-label="Buyer orders" className="mt-7 space-y-4">
        {isLoading ? (
          <p role="status" className="rounded-2xl bg-white p-8 text-center text-sm font-bold text-[#68766d]">
            Loading buyer orders...
          </p>
        ) : !error && orders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#174f38]/20 bg-white px-5 py-12 text-center">
            <h2 className="text-lg font-black text-[#174f38]">No buyer orders yet</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[#68766d]">
              Reservations for your published harvests will appear here.
            </p>
            <Link href="/dashboard/operator/batches" className="btn-primary mt-6">
              Manage batches
            </Link>
          </div>
        ) : (
          orders.map((order) => (
            <article key={order.id} className="rounded-[20px] border border-[#174f38]/10 bg-white p-5 shadow-[0_8px_24px_rgba(27,40,32,0.04)] sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-black text-[#174f38]">{order.batch?.title || "Harvest order"}</h2>
                  <p className="mt-1 text-sm text-[#68766d]">
                    {order.batch?.district || "District unavailable"} · {formatDate(order.createdAt)}
                  </p>
                </div>
                <p className="font-black text-[#174f38]">৳{order.total}</p>
              </div>

              <dl className="mt-5 grid gap-4 border-t border-[#174f38]/10 pt-5 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <dt className="text-xs font-bold text-[#68766d]">Buyer</dt>
                  <dd className="mt-1 font-bold text-[#174f38]">{order.buyerName}</dd>
                </div>
                <div>
                  <dt className="text-xs font-bold text-[#68766d]">Phone</dt>
                  <dd className="mt-1">
                    <a className="font-bold text-[#174f38] underline" href={`tel:${order.phone}`}>{order.phone}</a>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold text-[#68766d]">Quantity</dt>
                  <dd className="mt-1 font-bold text-[#174f38]">{order.quantityKg} kg</dd>
                </div>
                <div>
                  <dt className="text-xs font-bold text-[#68766d]">Payment</dt>
                  <dd className="mt-1 font-bold capitalize text-[#174f38]">{humanizeStatus(order.paymentStatus)}</dd>
                </div>
              </dl>

              <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
                <span className="rounded-full bg-[#edf4e9] px-3 py-1.5 capitalize text-[#174f38]">
                  Order: {humanizeStatus(order.status)}
                </span>
                <span className="rounded-full bg-[#f1f3f1] px-3 py-1.5 capitalize text-[#536259]">
                  Batch: {humanizeStatus(order.batchStatus)}
                </span>
              </div>

              <details className="mt-4 border-t border-[#174f38]/10 pt-4">
                <summary className="cursor-pointer text-sm font-bold text-[#174f38]">
                  Delivery details
                </summary>
                <div className="mt-3 space-y-2 text-sm leading-6 text-[#536259]">
                  <p>{order.deliveryAddress}</p>
                  {order.note && <p><span className="font-bold">Buyer note:</span> {order.note}</p>}
                </div>
              </details>
            </article>
          ))
        )}
      </section>
    </div>
  );
}

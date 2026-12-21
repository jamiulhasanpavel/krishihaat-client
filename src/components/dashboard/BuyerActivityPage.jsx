"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CreditCard, ShoppingBasket } from "lucide-react";
import { apiFetch } from "@/lib/api";

const pageContent = {
  orders: {
    label: "Orders",
    title: "My pre-orders",
    description: "Review your current and past harvest reservations.",
    emptyTitle: "No orders to show yet",
    emptyDescription: "Your harvest reservations will appear here after you place an order.",
    icon: ShoppingBasket,
  },
  payments: {
    label: "Payment history",
    title: "Payment history",
    description: "Keep track of payments and receipts for your harvest orders.",
    emptyTitle: "No payment records yet",
    emptyDescription: "A payment record will appear here after you start a checkout.",
    icon: CreditCard,
  },
};

export default function BuyerActivityPage({ type }) {
  const content = pageContent[type];
  const Icon = content.icon;
  const [activity, setActivity] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const endpoint = type === "payments"
      ? "/api/payments?limit=100"
      : "/api/orders?limit=100";
    apiFetch(endpoint, { auth: true, signal: controller.signal })
      .then((data) => setActivity(data?.items || []))
      .catch((fetchError) => {
        if (fetchError.name !== "AbortError") setError(fetchError);
      })
      .finally(() => setIsLoading(false));

    return () => controller.abort();
  }, [type]);

  return (
    <div className="container-shell py-8 sm:py-12">
      <p className="eyebrow">Buyer workspace</p>
      <h1 className="section-title mt-3">{content.title}</h1>
      <p className="mt-4 max-w-2xl leading-7 text-[#68766d]">{content.description}</p>

      <nav aria-label="Buyer account pages" className="mt-7 flex flex-wrap gap-2 border-b border-[#174f38]/10">
        <Link
          href="/dashboard/user"
          className="rounded-t-xl px-4 py-3 text-sm font-bold text-[#68766d] transition hover:bg-white hover:text-[#174f38]"
        >
          Overview
        </Link>
        <Link
          href="/dashboard/user/orders"
          aria-current={type === "orders" ? "page" : undefined}
          className={`rounded-t-xl px-4 py-3 text-sm font-bold transition ${
            type === "orders" ? "border-b-2 border-[#174f38] bg-white text-[#174f38]" : "text-[#68766d] hover:bg-white hover:text-[#174f38]"
          }`}
        >
          Orders
        </Link>
        <Link
          href="/dashboard/user/payments"
          aria-current={type === "payments" ? "page" : undefined}
          className={`rounded-t-xl px-4 py-3 text-sm font-bold transition ${
            type === "payments" ? "border-b-2 border-[#174f38] bg-white text-[#174f38]" : "text-[#68766d] hover:bg-white hover:text-[#174f38]"
          }`}
        >
          Payment history
        </Link>
      </nav>

      <section className="mt-7 rounded-[24px] border border-[#174f38]/10 bg-white p-6 shadow-[0_8px_24px_rgba(27,40,32,0.04)] sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow">{content.label}</p>
            <h2 className="mt-2 text-2xl font-black text-[#174f38]">
              {activity.length ? `${content.label} (${activity.length})` : content.emptyTitle}
            </h2>
          </div>
            <span className="rounded-full bg-[#edf4e9] px-3 py-1.5 text-xs font-bold text-[#174f38]">
              Live account data
            </span>
        </div>

          {error ? (
            <div role="alert" className="mt-6 rounded-2xl bg-[#fff7e6] p-5 text-sm leading-6 text-[#765b22]">
              Could not load your {content.label.toLowerCase()}: {error.message}
              {error.status === 401 && <> <Link href="/login" className="font-black underline">Sign in</Link></>}
            </div>
          ) : isLoading ? (
            <p role="status" className="mt-6 rounded-2xl bg-[#fbfcf8] p-8 text-center text-sm font-bold text-[#68766d]">
              Loading your account activity...
            </p>
          ) : activity.length ? type === "payments" ? (
            <div className="mt-6 space-y-3">
              {activity.map((payment) => (
                <article key={payment.id} className="rounded-2xl border border-[#174f38]/10 bg-[#fbfcf8] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="font-black text-[#174f38]">Payment for order {payment.orderId.slice(-8)}</h3>
                      <p className="mt-1 text-sm text-[#68766d]">
                        Transaction {payment.transactionId} · {new Date(payment.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <p className="font-black text-[#174f38]">
                      {payment.currency === "BDT" ? "৳" : `${payment.currency} `}{payment.amount}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex rounded-full bg-white px-3 py-1.5 text-xs font-bold capitalize text-[#536259]">
                    {payment.status.replaceAll("_", " ")}
                  </span>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              {activity.map((order) => (
                <article key={order.id} className="rounded-2xl border border-[#174f38]/10 bg-[#fbfcf8] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="font-black text-[#174f38]">{order.batch?.title || "Harvest order"}</h3>
                      <p className="mt-1 text-sm text-[#68766d]">
                        {order.quantityKg} kg · {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <p className="font-black text-[#174f38]">৳{order.total}</p>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
                    <span className="rounded-full bg-white px-3 py-1.5 text-[#536259]">
                      Order: {order.status.replaceAll("_", " ")}
                    </span>
                    <span className="rounded-full bg-white px-3 py-1.5 text-[#536259]">
                      Payment: {order.paymentStatus}
                    </span>
                    <span className="rounded-full bg-white px-3 py-1.5 capitalize text-[#536259]">
                      Harvest: {(order.batchStatus || "unavailable").replaceAll("_", " ")}
                    </span>
                  </div>
                  {order.paymentStatus === "paid" && (
                    <ol aria-label="Harvest delivery progress" className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {[
                        ["confirmed", "Paid"],
                        ["ready", "Preparing"],
                        ["dispatched", "On the way"],
                        ["delivered", "Delivered"],
                      ].map(([status, label], index) => {
                        const currentStep = order.batchStatus === "delivered" ? 3
                          : order.batchStatus === "dispatched" ? 2
                            : order.batchStatus === "ready" ? 1
                              : 0;
                        const isComplete = index <= currentStep;
                        return (
                          <li
                            key={status}
                            className={`rounded-lg px-3 py-2 text-center text-xs font-bold ${
                              isComplete ? "bg-[#edf4e9] text-[#174f38]" : "bg-white text-[#8a978e]"
                            }`}
                          >
                            {label}
                          </li>
                        );
                      })}
                    </ol>
                  )}
                  {order.paymentStatus !== "paid" && (
                    <p className="mt-4 text-xs leading-5 text-[#68766d]">
                      Delivery progress starts after payment is confirmed.
                    </p>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-[#174f38]/20 bg-[#fbfcf8] px-5 py-12 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#edf4e9] text-[#2f7d4f]">
                <Icon size={24} />
              </span>
              <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-[#68766d]">{content.emptyDescription}</p>
              <Link href="/batches" className="btn-primary mt-6">
                Browse harvests <ArrowRight size={18} />
              </Link>
            </div>
          )}
      </section>
    </div>
  );
}

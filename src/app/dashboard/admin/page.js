"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Boxes,
  CreditCard,
  Sprout,
  TrendingUp,
  Users,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

const formatDate = (date) => new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const formatTimestamp = (date) => {
  if (!date) return "—";
  const timestamp = new Date(date);
  return Number.isNaN(timestamp.getTime())
    ? "—"
    : timestamp.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

function currency(value) {
  return `৳${Number(value || 0).toLocaleString("en-US")}`;
}

export default function AdminDashboardPage() {
  const [overview, setOverview] = useState(null);
  const [payments, setPayments] = useState([]);
  const [batches, setBatches] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [operatorRequests, setOperatorRequests] = useState([]);
  const [operatorPagination, setOperatorPagination] = useState({ page: 1, totalPages: 0, totalItems: 0 });
  const [operatorPage, setOperatorPage] = useState(1);
  const [isLoadingOperators, setIsLoadingOperators] = useState(true);
  const [operatorError, setOperatorError] = useState("");
  const [operatorMessage, setOperatorMessage] = useState("");
  const [approvingId, setApprovingId] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    Promise.all([
      apiFetch("/api/admin/overview", { auth: true, signal: controller.signal }),
      apiFetch("/api/admin/payments", { auth: true, signal: controller.signal }),
      apiFetch("/api/admin/batches", { auth: true, signal: controller.signal }),
    ])
      .then(([overviewData, paymentsData, batchesData]) => {
        if (!active) return;
        setOverview(overviewData);
        setPayments(paymentsData?.items || paymentsData || []);
        setBatches(batchesData?.items || batchesData || []);
      })
      .catch((fetchError) => {
        if (active && fetchError.name !== "AbortError") setError(fetchError);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [refreshKey]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    apiFetch(`/api/admin/operators/pending?page=${operatorPage}&limit=10`, {
      auth: true,
      signal: controller.signal,
    })
      .then((data) => {
        if (!active) return;
        const pagination = data?.pagination || { page: operatorPage, totalPages: 0, totalItems: 0 };
        if (operatorPage > 1 && pagination.totalItems <= (operatorPage - 1) * pagination.limit) {
          setOperatorPage(operatorPage - 1);
          return;
        }
        setOperatorRequests(data?.items || []);
        setOperatorPagination(pagination);
      })
      .catch((fetchError) => {
        if (active && fetchError.name !== "AbortError") setOperatorError(fetchError.message);
      })
      .finally(() => {
        if (active) setIsLoadingOperators(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [operatorPage, refreshKey]);

  async function handleApproveOperator(operator) {
    setApprovingId(operator.id);
    setOperatorError("");
    setOperatorMessage("");
    try {
      await apiFetch(`/api/admin/operators/${encodeURIComponent(operator.id)}/approve`, {
        auth: true,
        method: "PATCH",
      });
      setOperatorRequests((requests) => requests.filter((request) => request.id !== operator.id));
      setOperatorMessage(`${operator.name} has been approved as an operator.`);
      setIsLoading(true);
      setIsLoadingOperators(true);
      setRefreshKey((key) => key + 1);
    } catch (actionError) {
      setOperatorError(actionError.message);
    } finally {
      setApprovingId("");
    }
  }

  const summary = overview?.summary || { batchCount: 0, availableListings: 0, availableStockKg: 0, districtCount: 0 };
  const categoryBreakdown = overview?.categories || [];
  const upcomingBatches = overview?.upcomingBatches || [];
  const userStats = overview?.users || { userCount: 0, operatorCount: 0, pendingOperatorCount: 0 };
  const orderStats = overview?.orders || { orderCount: 0, awaitingPaymentCount: 0, paidOrderCount: 0, paidRevenue: 0 };
  const validPayments = payments.filter((payment) => payment.status === "VALID");
  const paidRevenue = validPayments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

  const batchCategoryByTitle = new Map(
    batches.map((batch) => [batch.cropName, batch.category]),
  );
  const categoryRevenue = validPayments.reduce((result, payment) => {
    const category = batchCategoryByTitle.get(payment.cropName) || "Other";
    result.set(category, (result.get(category) || 0) + Number(payment.amount || 0));
    return result;
  }, new Map());
  const categoryRows = [...categoryRevenue.entries()].sort((a, b) => b[1] - a[1]);
  const maxCategoryRevenue = Math.max(1, ...categoryRows.map(([, value]) => value));

  const farmerRevenue = validPayments.reduce((result, payment) => {
    const farmer = payment.operatorEmail || payment.cropName || "Unknown farmer";
    result.set(farmer, (result.get(farmer) || 0) + Number(payment.amount || 0));
    return result;
  }, new Map());
  const topFarmers = [...farmerRevenue.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

  const monthlyRevenue = {};
  validPayments.forEach((payment) => {
    const date = new Date(payment.createdAt);
    if (Number.isNaN(date.getTime())) return;
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    monthlyRevenue[key] = (monthlyRevenue[key] || 0) + Number(payment.amount || 0);
  });
  const months = Array.from({ length: 12 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - 11 + index);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    return {
      key,
      label: date.toLocaleDateString("en-US", { month: "short" }),
      value: monthlyRevenue[key] || 0,
    };
  });
  const maxMonthlyRevenue = Math.max(1, ...months.map((month) => month.value));
  const chartPoints = months.map((month, index) => {
    const x = 4 + (index * 92) / 11;
    const y = 92 - (month.value / maxMonthlyRevenue) * 72;
    return `${x},${y}`;
  }).join(" ");

  const batchStatus = batches.reduce((result, batch) => {
    const status = batch.status || "open";
    result[status] = (result[status] || 0) + 1;
    return result;
  }, {});

  return (
    <div className="container-shell py-8 sm:py-12">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Admin workspace</p>
          <h1 className="section-title mt-3">Platform analytics</h1>
          <p className="mt-3 text-sm leading-6 text-[#68766d]">
            Live marketplace data across users, batches, orders and payments.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/dashboard/admin/crops" className="rounded-full border border-[#174f38]/15 px-5 py-3 text-sm font-bold text-[#174f38]">
            Manage crops
          </Link>
          <Link href="/dashboard/admin/users" className="btn-primary">
            Manage users
          </Link>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-6 rounded-2xl bg-[#fff7e6] p-4 text-sm text-[#765b22]">
          Could not load admin analytics: {error.message}
        </p>
      )}

      <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          [Users, "Total users", userStats.userCount, "Registered marketplace accounts"],
          [BadgeCheck, "Total operators", userStats.operatorCount, `${userStats.pendingOperatorCount} waiting for verification`],
          [Boxes, "Total batches", summary.batchCount, `${summary.availableListings} available listings`],
          [CreditCard, "Total revenue", currency(paidRevenue || orderStats.paidRevenue), "Valid completed payments"],
        ].map(([Icon, label, value, detail]) => (
          <article key={label} className="rounded-[20px] border border-[#174f38]/10 bg-white p-5 shadow-[0_8px_24px_rgba(27,40,32,0.04)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-[#68766d]">{label}</p>
                <p className="mt-3 text-3xl font-black text-[#174f38]">
                  {isLoading ? "…" : error ? "—" : value}
                </p>
                <p className="mt-2 text-xs leading-5 text-[#8a978e]">{detail}</p>
              </div>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#edf4e9] text-[#2f7d4f]">
                <Icon size={20} />
              </span>
            </div>
          </article>
        ))}
      </section>

      <section className="mt-7 grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <article className="rounded-[24px] border border-[#174f38]/10 bg-white p-6 shadow-[0_8px_24px_rgba(27,40,32,0.04)] sm:p-8">
          <p className="eyebrow">Payment mix</p>
          <h2 className="mt-2 text-2xl font-black text-[#174f38]">Revenue by crop category</h2>
          <div className="mt-7 space-y-5">
            {categoryRows.map(([category, value]) => (
              <div key={category}>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-bold text-[#1b2820]">{category}</span>
                  <span className="font-black text-[#174f38]">{currency(value)}</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-[#edf4e9]" role="meter" aria-valuemin={0} aria-valuemax={maxCategoryRevenue} aria-valuenow={value}>
                  <div className="h-full rounded-full bg-[#2f7d4f]" style={{ width: `${(value / maxCategoryRevenue) * 100}%` }} />
                </div>
              </div>
            ))}
            {categoryRows.length === 0 && (
              <p className="rounded-2xl bg-[#fbfcf8] py-10 text-center text-sm text-[#68766d]">No valid payment revenue yet.</p>
            )}
          </div>
        </article>

        <article className="rounded-[24px] border border-[#174f38]/10 bg-white p-6 shadow-[0_8px_24px_rgba(27,40,32,0.04)] sm:p-8">
          <p className="eyebrow">Farmer performance</p>
          <h2 className="mt-2 text-2xl font-black text-[#174f38]">Top farmer groups</h2>
          <div className="mt-6 space-y-3">
            {topFarmers.map(([farmer, value], index) => (
              <div key={farmer} className="flex items-center gap-3 rounded-2xl bg-[#fbfcf8] p-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#174f38] text-sm font-black text-white">{index + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-black text-[#174f38]">{farmer}</p>
                  <p className="mt-1 text-xs text-[#68766d]">Valid payment revenue</p>
                </div>
                <span className="text-sm font-black text-[#174f38]">{currency(value)}</span>
              </div>
            ))}
            {topFarmers.length === 0 && (
              <p className="rounded-2xl bg-[#fbfcf8] py-10 text-center text-sm text-[#68766d]">No farmer revenue data yet.</p>
            )}
          </div>
        </article>
      </section>

      <section className="mt-7 grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <article className="rounded-[24px] border border-[#174f38]/10 bg-white p-6 shadow-[0_8px_24px_rgba(27,40,32,0.04)] sm:p-8">
          <div className="flex items-start justify-between">
            <div>
              <p className="eyebrow">Revenue trend</p>
              <h2 className="mt-2 text-2xl font-black text-[#174f38]">Monthly revenue</h2>
            </div>
            <TrendingUp className="text-[#2f7d4f]" size={22} />
          </div>
          <div className="mt-7">
            <svg viewBox="0 0 100 100" role="img" aria-label="Monthly revenue trend" className="h-64 w-full overflow-visible">
              {[20, 40, 60, 80].map((line) => (
                <line key={line} x1="4" x2="96" y1={line} y2={line} stroke="#edf4e9" strokeWidth="1" />
              ))}
              <polygon points={`4,92 ${chartPoints} 96,92`} fill="#edf4e9" opacity="0.9" />
              <polyline points={chartPoints} fill="none" stroke="#2f7d4f" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              {months.map((month, index) => {
                const x = 4 + (index * 92) / 11;
                const y = 92 - (month.value / maxMonthlyRevenue) * 72;
                return <circle key={month.key} cx={x} cy={y} r="1.7" fill="#174f38" />;
              })}
            </svg>
            <div className="grid grid-cols-12 gap-1 text-[10px] text-[#8a978e]">
              {months.map((month) => <span key={month.key} className="text-center">{month.label}</span>)}
            </div>
          </div>
        </article>

        <div className="grid gap-6">
          <article className="rounded-[24px] border border-[#174f38]/10 bg-white p-6 shadow-[0_8px_24px_rgba(27,40,32,0.04)] sm:p-8">
            <p className="eyebrow">Marketplace</p>
            <h2 className="mt-2 text-2xl font-black text-[#174f38]">Orders by status</h2>
            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                ["Paid", orderStats.paidOrderCount, "#174f38"],
                ["Awaiting", orderStats.awaitingPaymentCount, "#f3bb45"],
                ["Total", orderStats.orderCount, "#2f7d4f"],
              ].map(([label, value, color]) => (
                <div key={label} className="rounded-2xl border border-[#174f38]/10 p-4 text-center">
                  <span className="mx-auto block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
                  <p className="mt-3 text-2xl font-black text-[#174f38]">{isLoading ? "…" : value}</p>
                  <p className="mt-1 text-xs font-bold text-[#68766d]">{label}</p>
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-[24px] border border-[#174f38]/10 bg-white p-6 shadow-[0_8px_24px_rgba(27,40,32,0.04)] sm:p-8">
            <p className="eyebrow">Inventory</p>
            <h2 className="mt-2 text-2xl font-black text-[#174f38]">Batches by status</h2>
            <div className="mt-5 flex flex-wrap gap-2">
              {Object.entries(batchStatus).map(([status, count]) => (
                <span key={status} className="rounded-full bg-[#edf4e9] px-4 py-2 text-xs font-black capitalize text-[#174f38]">
                  {status}: {count}
                </span>
              ))}
              {Object.keys(batchStatus).length === 0 && <p className="text-sm text-[#68766d]">No batch data.</p>}
            </div>
          </article>
        </div>
      </section>

      <section className="mt-7 overflow-hidden rounded-[24px] border border-[#174f38]/10 bg-white shadow-[0_8px_24px_rgba(27,40,32,0.04)]">
        <div className="flex flex-col justify-between gap-3 p-6 sm:flex-row sm:items-end sm:p-8">
          <div>
            <p className="eyebrow">Operator verification</p>
            <h2 className="mt-2 text-2xl font-black text-[#174f38]">Approval requests</h2>
          </div>
          <span className="w-fit rounded-full bg-[#fff7e6] px-4 py-2 text-xs font-bold text-[#765b22]">
            {isLoading ? "Loading…" : `${userStats.pendingOperatorCount} pending`}
          </span>
        </div>
        {operatorError && <p role="alert" className="mx-6 mb-4 rounded-xl bg-[#fff7e6] p-4 text-sm text-[#765b22] sm:mx-8">{operatorError}</p>}
        {operatorMessage && <p role="status" className="mx-6 mb-4 rounded-xl bg-[#edf4e9] p-4 text-sm text-[#174f38] sm:mx-8">{operatorMessage}</p>}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-y border-[#174f38]/10 bg-[#fbfcf8] text-xs uppercase tracking-wide text-[#68766d]">
                <th className="px-6 py-3 font-black">Applicant</th>
                <th className="px-4 py-3 font-black">Request date</th>
                <th className="px-6 py-3 text-right font-black">Action</th>
              </tr>
            </thead>
            <tbody>
              {operatorRequests.map((operator) => (
                <tr key={operator.id} className="border-b border-[#174f38]/10 last:border-b-0">
                  <td className="px-6 py-4">
                    <p className="font-bold text-[#174f38]">{operator.name || "Unnamed applicant"}</p>
                    <p className="mt-1 text-xs text-[#68766d]">{operator.email}</p>
                  </td>
                  <td className="px-4 py-4 text-[#536259]">{formatTimestamp(operator.createdAt)}</td>
                  <td className="px-6 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleApproveOperator(operator)}
                      disabled={Boolean(approvingId)}
                      className="rounded-full bg-[#174f38] px-4 py-2 text-xs font-black text-white transition hover:bg-[#2f7d4f] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {approvingId === operator.id ? "Approving…" : "Approve"}
                    </button>
                  </td>
                </tr>
              ))}
              {!isLoadingOperators && operatorRequests.length === 0 && (
                <tr><td colSpan={3} className="px-6 py-8 text-center text-sm text-[#68766d]">No operator requests are waiting for approval.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-[#174f38]/10 px-6 py-4 sm:px-8">
          <span className="text-xs text-[#68766d]">Page {operatorPage} of {Math.max(operatorPagination.totalPages, 1)}</span>
          <div className="flex gap-2">
            <button type="button" onClick={() => setOperatorPage((page) => Math.max(1, page - 1))} disabled={operatorPage <= 1} className="rounded-full border border-[#174f38]/15 px-4 py-2 text-xs font-bold text-[#174f38] disabled:opacity-40">Previous</button>
            <button type="button" onClick={() => setOperatorPage((page) => page + 1)} disabled={operatorPage >= operatorPagination.totalPages} className="rounded-full border border-[#174f38]/15 px-4 py-2 text-xs font-bold text-[#174f38] disabled:opacity-40">Next</button>
          </div>
        </div>
      </section>

      <section className="mt-7 overflow-hidden rounded-[24px] border border-[#174f38]/10 bg-white shadow-[0_8px_24px_rgba(27,40,32,0.04)]">
        <div className="flex items-start gap-3 p-6 sm:p-8">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#edf4e9] text-[#2f7d4f]"><Sprout size={21} /></span>
          <div><p className="eyebrow">Harvest schedule</p><h2 className="mt-2 text-2xl font-black text-[#174f38]">Upcoming harvests</h2></div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] border-collapse text-left text-sm">
            <thead><tr className="border-y border-[#174f38]/10 bg-[#fbfcf8] text-xs uppercase tracking-wide text-[#68766d]"><th className="px-6 py-3 font-black">Batch</th><th className="px-4 py-3 font-black">District</th><th className="px-4 py-3 font-black">Harvest date</th><th className="px-6 py-3 text-right font-black">Available</th></tr></thead>
            <tbody>
              {upcomingBatches.map((batch) => (
                <tr key={batch.id} className="border-b border-[#174f38]/10 last:border-b-0">
                  <td className="px-6 py-4"><Link href={`/batches/${batch.id}`} className="font-bold text-[#174f38]">{batch.title}</Link><span className="mt-1 block text-xs text-[#8a978e]">{batch.category}</span></td>
                  <td className="px-4 py-4 text-[#536259]">{batch.district}</td>
                  <td className="px-4 py-4 text-[#536259]">{formatDate(batch.harvestDate)}</td>
                  <td className="px-6 py-4 text-right font-bold text-[#174f38]">{batch.availableKg} kg</td>
                </tr>
              ))}
              {!isLoading && upcomingBatches.length === 0 && <tr><td colSpan={4} className="px-6 py-8 text-center text-sm text-[#68766d]">No upcoming open harvests.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

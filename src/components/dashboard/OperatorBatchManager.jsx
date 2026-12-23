"use client";

import { useEffect, useMemo, useState } from "react";
import { Boxes, CheckCircle2, ChevronDown, ChevronUp, CirclePlus, PackageCheck, Sprout, Trash2, Truck, Users } from "lucide-react";
import { BANGLADESH_DISTRICTS } from "@/constants/districts";
import { demoBatches } from "@/constants/demoData";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

const defaultCategories = [...new Set(demoBatches.map((batch) => batch.category))].sort();

function getOperatorApiError(error) {
  return error.status === 403
    ? "Your operator account needs admin approval. Ask an admin to verify it, then sign out and back in."
    : error.message;
}

const statusActions = {
  draft: [{ status: "open", label: "Publish batch" }],
  open: [
    { status: "paused", label: "Pause batch" },
    { status: "ready", label: "Mark ready" },
  ],
  paused: [{ status: "open", label: "Resume batch" }],
  ready: [{ status: "dispatched", label: "Mark dispatched" }],
  dispatched: [{ status: "delivered", label: "Mark delivered" }],
  delivered: [],
};

const statusLabels = {
  draft: "Draft",
  open: "Open",
  paused: "Paused",
  ready: "Ready for delivery",
  dispatched: "Dispatched",
  delivered: "Delivered",
};

export default function OperatorBatchManager() {
  const { data: session, isPending: isSessionPending } = authClient.useSession();
  const role = session?.user?.role;
  const [batches, setBatches] = useState([]);
  const [categories, setCategories] = useState(defaultCategories);
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);
  const [expandedBuyerBatchId, setExpandedBuyerBatchId] = useState(null);
  const [buyerOrdersByBatch, setBuyerOrdersByBatch] = useState({});
  const [loadingBuyerBatches, setLoadingBuyerBatches] = useState({});
  const [buyerOrderErrors, setBuyerOrderErrors] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [busyBatchId, setBusyBatchId] = useState("");

  useEffect(() => {
    if (isSessionPending || role !== "operator") {
      setIsLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    setIsLoading(true);
    apiFetch("/api/crops", { signal: controller.signal })
      .then((data) => {
        const catalogCategories = (Array.isArray(data) ? data : [])
          .map((crop) => crop.category)
          .filter(Boolean);
        setCategories((current) => [...new Set([...current, ...catalogCategories])].sort());
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setMessage(`Could not refresh crop categories: ${error.message}`);
          setMessageIsError(true);
        }
      });

    apiFetch("/api/operator/batches?limit=100", { auth: true, signal: controller.signal })
      .then((data) => setBatches(data?.items || []))
      .catch((error) => {
        if (error.name !== "AbortError") {
          setMessage(`Could not load your batches: ${getOperatorApiError(error)}`);
          setMessageIsError(true);
        }
      })
      .finally(() => setIsLoading(false));

    return () => controller.abort();
  }, [isSessionPending, role]);

  const stats = useMemo(() => ({
    open: batches.filter((batch) => batch.status === "open").length,
    drafts: batches.filter((batch) => batch.status === "draft").length,
    stock: batches.reduce((total, batch) => total + batch.availableKg, 0),
  }), [batches]);

  async function createBatch(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    setMessage("");
    setMessageIsError(false);
    try {
      const batch = await apiFetch("/api/operator/batches", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          title: String(data.get("title")).trim(),
          cropName: String(data.get("cropName")).trim(),
          category: data.get("category"),
          district: data.get("district"),
          harvestDate: data.get("harvestDate"),
          pricePerKg: Number(data.get("pricePerKg")),
          availableKg: Number(data.get("availableKg")),
          description: String(data.get("description")).trim(),
        }),
      });
      setBatches((current) => [batch, ...current]);
      setMessage(`${batch.title} is now live in the marketplace.`);
      form.reset();
    } catch (error) {
      setMessage(`Could not create batch: ${getOperatorApiError(error)}`);
      setMessageIsError(true);
    }
  }

  async function updateStatus(batchId, status) {
    setBusyBatchId(batchId);
    setMessage("");
    setMessageIsError(false);
    try {
      const batch = await apiFetch(`/api/operator/batches/${batchId}`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ status }),
      });
      setBatches((current) => current.map((item) => item.id === batchId ? batch : item));
      setMessage(`${batch.title} status updated to ${status}.`);
    } catch (error) {
      setMessage(`Could not update batch: ${getOperatorApiError(error)}`);
      setMessageIsError(true);
    } finally {
      setBusyBatchId("");
    }
  }

  async function removeBatch(batchId) {
    setBusyBatchId(batchId);
    setMessage("");
    setMessageIsError(false);
    try {
      await apiFetch(`/api/operator/batches/${batchId}`, {
        method: "DELETE",
        auth: true,
      });
      setBatches((current) => current.filter((batch) => batch.id !== batchId));
      setMessage("Draft batch deleted.");
    } catch (error) {
      setMessage(`Could not delete batch: ${getOperatorApiError(error)}`);
      setMessageIsError(true);
    } finally {
      setBusyBatchId("");
    }
  }

  async function toggleBuyerList(batchId) {
    if (expandedBuyerBatchId === batchId) {
      setExpandedBuyerBatchId(null);
      return;
    }

    setExpandedBuyerBatchId(batchId);
    if (Object.hasOwn(buyerOrdersByBatch, batchId) || loadingBuyerBatches[batchId]) {
      return;
    }

    setLoadingBuyerBatches((current) => ({ ...current, [batchId]: true }));
    setBuyerOrderErrors((current) => ({ ...current, [batchId]: "" }));
    try {
      const data = await apiFetch(
        `/api/operator/orders?batchId=${encodeURIComponent(batchId)}&limit=100`,
        { auth: true },
      );
      setBuyerOrdersByBatch((current) => ({
        ...current,
        [batchId]: data?.items || [],
      }));
    } catch (error) {
      setBuyerOrderErrors((current) => ({ ...current, [batchId]: getOperatorApiError(error) }));
    } finally {
      setLoadingBuyerBatches((current) => ({ ...current, [batchId]: false }));
    }
  }

  if (isSessionPending) {
    return (
      <div className="container-shell py-8 sm:py-12">
        <p role="status" className="rounded-xl bg-[#edf4e9] p-4 text-sm text-[#174f38]">
          Checking operator access...
        </p>
      </div>
    );
  }

  if (role !== "operator") {
    return (
      <div className="container-shell py-8 sm:py-12">
        <p className="eyebrow">Farmer / operator workspace</p>
        <h1 className="section-title mt-3">Operator access required</h1>
        <p role="alert" className="mt-4 max-w-2xl rounded-xl bg-[#fff7e6] p-4 text-sm leading-6 text-[#765b22]">
          You are signed in as {role || "a buyer"}. Batch creation and management require an approved operator account.
          Sign out and use an operator account, or ask an admin to approve your operator request.
        </p>
      </div>
    );
  }

  return (
    <div className="container-shell py-8 sm:py-12">
      <p className="eyebrow">Farmer / operator workspace</p>
      <h1 className="section-title mt-3">Manage harvest batches</h1>
      <p className="mt-4 max-w-2xl leading-7 text-[#68766d]">
        Create and manage your harvest listings. New batches are published to the marketplace immediately.
      </p>

      <div className="mt-7 grid gap-4 sm:grid-cols-3">
        {[
          [Boxes, "Open batches", stats.open],
          [Sprout, "Draft batches", stats.drafts],
          [PackageCheck, "Available stock (kg)", stats.stock],
        ].map(([Icon, label, value]) => (
          <article key={label} className="rounded-[20px] border border-[#174f38]/10 bg-white p-5 shadow-[0_8px_24px_rgba(27,40,32,0.04)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-[#68766d]">{label}</p>
                <p className="mt-3 text-3xl font-black text-[#174f38]">{value}</p>
              </div>
              <span className="grid h-11 w-11 place-items-center rounded-full bg-[#edf4e9] text-[#2f7d4f]"><Icon size={20} /></span>
            </div>
          </article>
        ))}
      </div>

      <section id="new-batch" className="mt-7 scroll-mt-24 rounded-[24px] border border-[#174f38]/10 bg-white p-6 shadow-[0_8px_24px_rgba(27,40,32,0.04)] sm:p-8">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#edf4e9] text-[#2f7d4f]"><CirclePlus size={21} /></span>
          <div>
            <p className="eyebrow">Create listing</p>
            <h2 className="mt-2 text-2xl font-black text-[#174f38]">Add a harvest batch</h2>
          </div>
        </div>

        <form onSubmit={createBatch} className="mt-7 grid gap-5 md:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-[#1b2820]">Crop name</span>
            <input name="cropName" required className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 outline-none focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15" />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-[#1b2820]">Batch title</span>
            <input name="title" required className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 outline-none focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15" />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-[#1b2820]">Category</span>
            <select name="category" required defaultValue="" className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 outline-none focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15">
              <option value="" disabled>Select a category</option>
              {categories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-[#1b2820]">District</span>
            <select name="district" required defaultValue="" className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 outline-none focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15">
              <option value="" disabled>Select a district</option>
              {BANGLADESH_DISTRICTS.map((district) => <option key={district} value={district}>{district}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-[#1b2820]">Harvest date</span>
            <input name="harvestDate" type="date" required className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 outline-none focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15" />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-[#1b2820]">Price per kg (৳)</span>
            <input name="pricePerKg" type="number" min="1" step="1" required className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 outline-none focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15" />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-[#1b2820]">Available quantity (kg)</span>
            <input name="availableKg" type="number" min="1" step="1" required className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 outline-none focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15" />
          </label>
          <label className="block md:col-span-2">
            <span className="mb-2 block text-sm font-bold text-[#1b2820]">Description</span>
            <textarea name="description" rows={4} required className="w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 py-3 outline-none focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15" />
          </label>

          {message && (
            <p
              role={messageIsError ? "alert" : "status"}
              aria-live="polite"
              className={`rounded-xl p-3 text-sm md:col-span-2 ${messageIsError ? "bg-[#fbefed] text-[#a33f32]" : "bg-[#edf4e9] text-[#174f38]"}`}
            >
              {message}
            </p>
          )}

          <div className="md:col-span-2">
            <button type="submit" className="btn-primary">
              Publish batch <CirclePlus size={18} />
            </button>
          </div>
        </form>
      </section>

      <section className="mt-7 rounded-[24px] border border-[#174f38]/10 bg-white p-6 shadow-[0_8px_24px_rgba(27,40,32,0.04)] sm:p-8">
        <div>
          <p className="eyebrow">Saved in your account</p>
          <h2 className="mt-2 text-2xl font-black text-[#174f38]">Your batches</h2>
        </div>

        {isLoading ? (
          <p role="status" className="mt-6 rounded-2xl bg-[#fbfcf8] p-8 text-center text-sm font-bold text-[#68766d]">
          Loading your batches...
          </p>
        ) : batches.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-[#174f38]/20 bg-[#fbfcf8] px-5 py-10 text-center">
          <h3 className="text-lg font-black text-[#174f38]">No batches yet</h3>
          <p className="mt-2 text-sm leading-6 text-[#68766d]">Use the form above to save your first draft.</p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {batches.map((batch) => (
              <article key={batch.id} className="rounded-2xl border border-[#174f38]/10 p-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-black text-[#174f38]">{batch.title}</h3>
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                        batch.status === "open" || batch.status === "ready" ? "bg-[#edf4e9] text-[#174f38]" :
                          batch.status === "paused" ? "bg-[#fff7e6] text-[#765b22]" :
                            "bg-[#f1f3f1] text-[#68766d]"
                      }`}>
                        {statusLabels[batch.status]}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[#68766d]">{batch.cropName} · {batch.category} · {batch.district}</p>
                    <p className="mt-3 text-sm font-bold text-[#1b2820]">
                      ৳{batch.pricePerKg}/kg · {batch.availableKg} kg · Harvest {batch.harvestDate}
                    </p>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-[#68766d]">{batch.description}</p>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#174f38]/10 pt-4">
                  {(statusActions[batch.status] || []).map((action) => (
                    <button
                      key={action.status}
                      type="button"
                      onClick={() => updateStatus(batch.id, action.status)}
                      disabled={busyBatchId === batch.id}
                      className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#174f38]/15 px-4 text-xs font-bold text-[#174f38] transition hover:bg-[#edf4e9] disabled:opacity-50"
                    >
                      {action.status === "dispatched" ? <Truck size={15} /> :
                        action.status === "delivered" ? <CheckCircle2 size={15} /> : null}
                      {action.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => toggleBuyerList(batch.id)}
                    aria-expanded={expandedBuyerBatchId === batch.id}
                    className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#174f38]/15 px-4 text-xs font-bold text-[#174f38] transition hover:bg-[#edf4e9]"
                  >
                    <Users size={15} />
                    Buyer list
                    {expandedBuyerBatchId === batch.id ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeBatch(batch.id)}
                    disabled={busyBatchId === batch.id || batch.status !== "draft"}
                    aria-label={`Remove ${batch.title}`}
                    className="ml-auto grid h-10 w-10 place-items-center rounded-full border border-[#b54a3a]/20 text-[#b54a3a] transition hover:bg-[#fbefed] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
                {expandedBuyerBatchId === batch.id && (
                  <div className="mt-4 rounded-xl bg-[#fbfcf8] p-5" aria-label={`Buyer list for ${batch.title}`}>
                    <h4 className="font-black text-[#174f38]">Buyer reservations</h4>
                    {loadingBuyerBatches[batch.id] ? (
                      <p role="status" className="mt-3 text-sm text-[#68766d]">Loading reservations...</p>
                    ) : buyerOrderErrors[batch.id] ? (
                      <p role="alert" className="mt-3 text-sm text-[#a33f32]">
                        Could not load reservations: {buyerOrderErrors[batch.id]}
                      </p>
                    ) : buyerOrdersByBatch[batch.id]?.length ? (
                      <div className="mt-3 space-y-3">
                        {buyerOrdersByBatch[batch.id].map((order) => (
                          <article key={order.id} className="rounded-xl border border-[#174f38]/10 bg-white p-4">
                            <div className="flex flex-wrap justify-between gap-3">
                              <div>
                                <p className="font-bold text-[#174f38]">{order.buyerName}</p>
                                <a href={`tel:${order.phone}`} className="mt-1 block text-sm text-[#536259] underline">
                                  {order.phone}
                                </a>
                              </div>
                              <div className="text-right text-sm">
                                <p className="font-black text-[#174f38]">{order.quantityKg} kg · ৳{order.total}</p>
                                <p className="mt-1 capitalize text-[#68766d]">
                                  {order.status.replaceAll("_", " ")} · payment {order.paymentStatus}
                                </p>
                              </div>
                            </div>
                            <p className="mt-3 text-sm leading-6 text-[#536259]">{order.deliveryAddress}</p>
                            {order.note && (
                              <p className="mt-2 text-sm leading-6 text-[#536259]">
                                <span className="font-bold">Buyer note:</span> {order.note}
                              </p>
                            )}
                          </article>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-sm leading-6 text-[#68766d]">
                        No buyer reservations for this batch yet.
                      </p>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

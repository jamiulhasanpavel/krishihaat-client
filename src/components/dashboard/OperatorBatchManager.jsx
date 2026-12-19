"use client";

import { useMemo, useState } from "react";
import { AlertCircle, Boxes, CirclePlus, PackageCheck, Sprout, Trash2 } from "lucide-react";
import { BANGLADESH_DISTRICTS } from "@/constants/districts";
import { demoBatches } from "@/constants/demoData";

const categories = [...new Set(demoBatches.map((batch) => batch.category))].sort();

export default function OperatorBatchManager() {
  const [batches, setBatches] = useState([]);
  const [message, setMessage] = useState("");

  const stats = useMemo(() => ({
    open: batches.filter((batch) => batch.status === "open").length,
    drafts: batches.filter((batch) => batch.status === "draft").length,
    stock: batches.reduce((total, batch) => total + batch.availableKg, 0),
  }), [batches]);

  function createBatch(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    const batch = {
      id: `preview-${Date.now()}`,
      title: data.get("title").trim(),
      cropName: data.get("cropName").trim(),
      category: data.get("category"),
      district: data.get("district"),
      harvestDate: data.get("harvestDate"),
      pricePerKg: Number(data.get("pricePerKg")),
      availableKg: Number(data.get("availableKg")),
      description: data.get("description").trim(),
      status: "draft",
    };

    setBatches((current) => [batch, ...current]);
    setMessage(`${batch.title} added as an unsaved draft preview.`);
    form.reset();
  }

  function toggleStatus(batchId) {
    setBatches((current) => current.map((batch) => (
      batch.id === batchId
        ? { ...batch, status: batch.status === "open" ? "paused" : "open" }
        : batch
    )));
  }

  function removeBatch(batchId) {
    setBatches((current) => current.filter((batch) => batch.id !== batchId));
  }

  return (
    <div className="container-shell py-8 sm:py-12">
      <p className="eyebrow">Farmer / operator workspace</p>
      <h1 className="section-title mt-3">Manage harvest batches</h1>
      <p className="mt-4 max-w-2xl leading-7 text-[#68766d]">
        Prepare a harvest listing and review its status before it is connected to the marketplace.
      </p>

      <div role="note" className="mt-6 flex items-start gap-3 rounded-2xl border border-[#e7c96b]/50 bg-[#fff9e8] p-4 text-sm leading-6 text-[#765b22]">
        <AlertCircle size={19} className="mt-0.5 shrink-0" />
        <p>Preview only: drafts and status changes are held in page memory. They are not saved or published, and leaving or refreshing this page clears them.</p>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-3">
        {[
          [Boxes, "Open previews", stats.open],
          [Sprout, "Draft previews", stats.drafts],
          [PackageCheck, "Preview stock (kg)", stats.stock],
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
            <p role="status" aria-live="polite" className="rounded-xl bg-[#edf4e9] p-3 text-sm text-[#174f38] md:col-span-2">
              {message}
            </p>
          )}

          <div className="md:col-span-2">
            <button type="submit" className="btn-primary">
              Add draft preview <CirclePlus size={18} />
            </button>
          </div>
        </form>
      </section>

      <section className="mt-7 rounded-[24px] border border-[#174f38]/10 bg-white p-6 shadow-[0_8px_24px_rgba(27,40,32,0.04)] sm:p-8">
        <div>
          <p className="eyebrow">Current page session</p>
          <h2 className="mt-2 text-2xl font-black text-[#174f38]">Your batch previews</h2>
        </div>

        {batches.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-[#174f38]/20 bg-[#fbfcf8] px-5 py-10 text-center">
            <h3 className="text-lg font-black text-[#174f38]">No batch previews yet</h3>
            <p className="mt-2 text-sm leading-6 text-[#68766d]">Use the form above to create a temporary batch preview.</p>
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
                        batch.status === "open" ? "bg-[#edf4e9] text-[#174f38]" :
                          batch.status === "paused" ? "bg-[#fff7e6] text-[#765b22]" :
                            "bg-[#f1f3f1] text-[#68766d]"
                      }`}>
                        {batch.status === "open" ? "Open preview" : batch.status === "paused" ? "Paused preview" : "Draft preview"}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[#68766d]">{batch.cropName} · {batch.category} · {batch.district}</p>
                    <p className="mt-3 text-sm font-bold text-[#1b2820]">
                      ৳{batch.pricePerKg}/kg · {batch.availableKg} kg · Harvest {batch.harvestDate}
                    </p>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-[#68766d]">{batch.description}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => toggleStatus(batch.id)}
                      className="min-h-10 rounded-full border border-[#174f38]/15 px-4 text-xs font-bold text-[#174f38] transition hover:bg-[#edf4e9]"
                    >
                      {batch.status === "open" ? "Pause preview" : "Mark open"}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeBatch(batch.id)}
                      aria-label={`Remove ${batch.title}`}
                      className="grid h-10 w-10 place-items-center rounded-full border border-[#b54a3a]/20 text-[#b54a3a] transition hover:bg-[#fbefed]"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

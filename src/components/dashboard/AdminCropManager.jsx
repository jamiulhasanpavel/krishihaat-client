"use client";

import { useEffect, useRef, useState } from "react";
import { apiFetch } from "@/lib/api";
import { demoBatches } from "@/constants/demoData";

const categories = [...new Set(demoBatches.map((batch) => batch.category))].sort();

export default function AdminCropManager() {
  const formRef = useRef(null);
  const [crops, setCrops] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [editingCropId, setEditingCropId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    apiFetch("/api/admin/crops", { auth: true, signal: controller.signal })
      .then((data) => setCrops(Array.isArray(data) ? data : []))
      .catch((fetchError) => {
        if (fetchError.name !== "AbortError") setError(fetchError.message);
      })
      .finally(() => setIsLoading(false));

    return () => controller.abort();
  }, []);

  function resetForm() {
    formRef.current?.reset();
    setEditingCropId("");
    setError("");
    setMessage("");
  }

  async function saveCrop(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const crop = {
      name: String(formData.get("name") || "").trim(),
      category: String(formData.get("category") || "").trim(),
      image: String(formData.get("image") || "").trim() || null,
      season: "",
      description: "",
      isActive: true,
    };

    setIsSaving(true);
    setError("");
    setMessage("");
    try {
      const savedCrop = await apiFetch(
        editingCropId ? `/api/admin/crops/${encodeURIComponent(editingCropId)}` : "/api/admin/crops",
        {
          auth: true,
          method: editingCropId ? "PATCH" : "POST",
          body: JSON.stringify(crop),
        },
      );
      setCrops((current) => editingCropId
        ? current.map((item) => item.id === savedCrop.id ? savedCrop : item)
        : [...current, savedCrop].sort((a, b) => a.name.localeCompare(b.name)));
      setMessage(editingCropId ? `${savedCrop.name} updated.` : `${savedCrop.name} added to the catalog.`);
      formRef.current?.reset();
      setEditingCropId("");
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsSaving(false);
    }
  }

  function editCrop(crop) {
    setEditingCropId(crop.id);
    setError("");
    setMessage("");
    if (formRef.current) {
      formRef.current.elements.name.value = crop.name;
      formRef.current.elements.category.value = crop.category;
      formRef.current.elements.image.value = crop.image || "";
      formRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  async function removeCrop(crop) {
    if (!window.confirm(`Remove ${crop.name} from the crop catalog?`)) {
      return;
    }

    setDeletingId(crop.id);
    setError("");
    setMessage("");
    try {
      await apiFetch(`/api/admin/crops/${encodeURIComponent(crop.id)}`, {
        auth: true,
        method: "DELETE",
      });
      setCrops((current) => current.filter((item) => item.id !== crop.id));
      if (editingCropId === crop.id) resetForm();
      setMessage(`${crop.name} removed from the catalog.`);
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setDeletingId("");
    }
  }

  return (
    <div className="container-shell py-8 sm:py-12">
      <p className="eyebrow">Admin workspace</p>
      <h1 className="section-title mt-3">Manage crop catalog</h1>
      <p className="mt-4 max-w-2xl leading-7 text-[#68766d]">
        Keep the crop names and categories used by the marketplace up to date.
      </p>

      <section id="crop-form" className="mt-7 scroll-mt-24 rounded-[24px] border border-[#174f38]/10 bg-white p-6 shadow-[0_8px_24px_rgba(27,40,32,0.04)] sm:p-8">
        <p className="eyebrow">{editingCropId ? "Update listing" : "New catalog item"}</p>
        <h2 className="mt-2 text-2xl font-black text-[#174f38]">
          {editingCropId ? "Edit crop" : "Add a crop"}
        </h2>
        <form ref={formRef} onSubmit={saveCrop} className="mt-6 grid gap-5 md:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-[#1b2820]">Crop name</span>
            <input name="name" required maxLength={120} className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 outline-none focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15" />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-[#1b2820]">Category</span>
            <input name="category" list="crop-categories" required maxLength={80} className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 outline-none focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15" />
            <datalist id="crop-categories">
              {categories.map((category) => <option key={category} value={category} />)}
            </datalist>
          </label>
          <label className="block md:col-span-2">
            <span className="mb-2 block text-sm font-bold text-[#1b2820]">Unsplash image URL <span className="font-normal text-[#68766d]">(optional)</span></span>
            <input name="image" type="url" maxLength={2048} className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 outline-none focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15" />
          </label>

          {error && <p role="alert" className="rounded-xl bg-[#fbefed] p-3 text-sm text-[#a33f32] md:col-span-2">{error}</p>}
          {message && <p role="status" className="rounded-xl bg-[#edf4e9] p-3 text-sm text-[#174f38] md:col-span-2">{message}</p>}

          <div className="flex flex-wrap gap-3 md:col-span-2">
            <button type="submit" disabled={isSaving} className="btn-primary disabled:pointer-events-none disabled:opacity-60">
              {isSaving ? "Saving..." : editingCropId ? "Save changes" : "Add crop"}
            </button>
            {editingCropId && (
              <button type="button" onClick={resetForm} className="min-h-11 rounded-full border border-[#174f38]/15 px-5 font-bold text-[#174f38]">
                Cancel edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="mt-7 rounded-[24px] border border-[#174f38]/10 bg-white p-6 shadow-[0_8px_24px_rgba(27,40,32,0.04)] sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Marketplace data</p>
            <h2 className="mt-2 text-2xl font-black text-[#174f38]">Crops ({crops.length})</h2>
          </div>
        </div>

        {isLoading ? (
          <p role="status" className="mt-6 rounded-2xl bg-[#fbfcf8] p-8 text-center text-sm font-bold text-[#68766d]">
            Loading crop catalog...
          </p>
        ) : crops.length ? (
          <ul className="mt-6 divide-y divide-[#174f38]/10">
            {crops.map((crop) => (
              <li key={crop.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div>
                  <h3 className="font-black text-[#174f38]">{crop.name}</h3>
                  <p className="mt-1 text-sm text-[#68766d]">{crop.category}</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => editCrop(crop)} className="rounded-full border border-[#174f38]/15 px-4 py-2 text-sm font-bold text-[#174f38] hover:bg-[#edf4e9]">
                    Edit
                  </button>
                  <button type="button" onClick={() => removeCrop(crop)} disabled={deletingId === crop.id} className="rounded-full border border-[#b54a3a]/20 px-4 py-2 text-sm font-bold text-[#a33f32] hover:bg-[#fbefed] disabled:opacity-50">
                    {deletingId === crop.id ? "Removing..." : "Remove"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-6 rounded-2xl border border-dashed border-[#174f38]/20 bg-[#fbfcf8] p-8 text-center text-sm leading-6 text-[#68766d]">
            No crops in the catalog yet. Add the first crop above.
          </p>
        )}
      </section>
    </div>
  );
}

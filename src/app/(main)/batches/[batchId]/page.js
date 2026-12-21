import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, MapPin, PackageCheck, ShieldCheck, Truck } from "lucide-react";
import { apiFetch } from "@/lib/api";
import BatchProgress from "@/components/batches/BatchProgress";

export default async function BatchDetailsPage({ params }) {
  const { batchId } = await params;
  let batch;
  try {
    batch = await apiFetch(`/api/batches/${batchId}`, { cache: "no-store" });
  } catch (error) {
    if (error.message === "Batch not found" || error.message === "Invalid batch ID") notFound();
    throw error;
  }

  const harvestDate = new Date(`${batch.harvestDate}T00:00:00`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const canPreOrder = batch.status === "open" && batch.availableKg > 0;

  return (
    <main className="bg-[#fbfcf8] py-8 sm:py-12">
      <div className="container-shell">
        <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-sm text-[#68766d]">
          <Link href="/" className="transition hover:text-[#174f38]">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/batches" className="transition hover:text-[#174f38]">Harvests</Link>
          <span aria-hidden="true">/</span>
          <span className="font-bold text-[#174f38]">{batch.cropName}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-[#edf4e9]">
              <Image
                src={batch.image || "https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&w=1200&q=85"}
                alt={batch.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover"
              />
              <span className="absolute left-5 top-5 rounded-full bg-white/95 px-4 py-2 text-sm font-black text-[#174f38]">
                {batch.category}
              </span>
              {!canPreOrder && (
                <span className="absolute right-5 top-5 rounded-full bg-[#b54a3a] px-4 py-2 text-sm font-black text-white">
                  {batch.availableKg <= 0 ? "Sold Out" : "Not Accepting Orders"}
                </span>
              )}
            </div>

            <div className="mt-8 rounded-[24px] border border-[#174f38]/10 bg-white p-6 sm:p-8">
              <p className="eyebrow">About this harvest</p>
              <h2 className="mt-3 text-2xl font-black text-[#174f38]">Fresh from the farm</h2>
              <p className="mt-4 leading-8 text-[#68766d]">{batch.description}</p>

              <div className="mt-7 border-t border-[#174f38]/10 pt-6">
                <div className="flex items-start gap-3">
                  <ShieldCheck size={21} className="mt-0.5 shrink-0 text-[#2f7d4f]" />
                  <div>
                    <h3 className="font-black text-[#174f38]">Verified farmer group</h3>
                    <p className="mt-1 text-sm leading-6 text-[#68766d]">
                      {batch.farmName} · Contact: {batch.operatorName}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <aside className="flex flex-col gap-6">
            <div className="rounded-[24px] border border-[#174f38]/10 bg-white p-6 shadow-[0_12px_35px_rgba(27,40,32,0.06)] sm:p-8">
              <p className="text-sm font-bold text-[#2f7d4f]">{batch.cropName}</p>
              <h1 className="mt-2 text-3xl font-black leading-tight text-[#174f38] sm:text-4xl">{batch.title}</h1>

              <div className="mt-7 grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3 rounded-2xl bg-[#fbfcf8] p-4">
                  <MapPin size={19} className="mt-0.5 shrink-0 text-[#2f7d4f]" />
                  <div>
                    <p className="text-xs font-bold text-[#68766d]">Grown in</p>
                    <p className="mt-1 font-black text-[#174f38]">{batch.district}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl bg-[#fbfcf8] p-4">
                  <CalendarDays size={19} className="mt-0.5 shrink-0 text-[#2f7d4f]" />
                  <div>
                    <p className="text-xs font-bold text-[#68766d]">Harvest date</p>
                    <p className="mt-1 font-black text-[#174f38]">{harvestDate}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl bg-[#fbfcf8] p-4">
                  <PackageCheck size={19} className="mt-0.5 shrink-0 text-[#2f7d4f]" />
                  <div>
                    <p className="text-xs font-bold text-[#68766d]">Available</p>
                    <p className="mt-1 font-black text-[#174f38]">{batch.availableKg} kg</p>
                    {batch.totalKg > 0 && (
                      <p className="mt-1 text-xs text-[#68766d]">of {batch.totalKg} kg offered</p>
                    )}
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl bg-[#fbfcf8] p-4">
                  <Truck size={19} className="mt-0.5 shrink-0 text-[#2f7d4f]" />
                  <div>
                    <p className="text-xs font-bold text-[#68766d]">Delivery charge</p>
                    <p className="mt-1 font-black text-[#174f38]">৳{batch.deliveryCharge}</p>
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <BatchProgress batch={batch} />
              </div>

              <div className="mt-7 flex items-end justify-between border-t border-[#174f38]/10 pt-6">
                <div>
                  <p className="text-sm text-[#68766d]">Price per kg</p>
                  <p className="mt-1 text-3xl font-black text-[#174f38]">৳{batch.pricePerKg}<span className="text-base">/kg</span></p>
                </div>
                <p className="text-right text-sm text-[#68766d]">
                  Minimum order
                  <span className="mt-1 block font-black text-[#174f38]">{batch.minOrderKg} kg</span>
                </p>
              </div>

              <p className={`mt-6 rounded-xl px-4 py-3 text-sm font-bold ${canPreOrder ? "bg-[#edf4e9] text-[#174f38]" : "bg-[#fbefed] text-[#a33f32]"}`}>
                {canPreOrder ? "This harvest is available for pre-order." : "This harvest is currently unavailable."}
              </p>
              {canPreOrder && (
                <Link
                  href={`/batches/${batch.id}/order`}
                  className="btn-primary mt-5 w-full"
                >
                  Start pre-order <ArrowRight size={18} />
                </Link>
              )}
            </div>

            <Link
              href="/batches"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#174f38]/15 px-5 font-black text-[#174f38] transition hover:bg-[#edf4e9]"
            >
              <ArrowLeft size={18} /> Back to all harvests
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}

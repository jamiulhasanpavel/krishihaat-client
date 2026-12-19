import Link from "next/link";
import { Boxes, MapPinned, PackageCheck, Sprout, Warehouse } from "lucide-react";
import { demoBatches } from "@/constants/demoData";

const availableBatches = demoBatches.filter(
  (batch) => batch.status === "open" && batch.availableKg > 0,
);
const totalAvailableKg = demoBatches.reduce((total, batch) => total + batch.availableKg, 0);
const districtCount = new Set(demoBatches.map((batch) => batch.district)).size;
const categoryCounts = demoBatches.reduce((counts, batch) => {
  counts[batch.category] = (counts[batch.category] || 0) + 1;
  return counts;
}, {});
const categoryBreakdown = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]);
const upcomingBatches = [...demoBatches]
  .sort((a, b) => a.harvestDate.localeCompare(b.harvestDate))
  .slice(0, 6);

const formatDate = (date) => new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export default function AdminDashboardPage() {
  return (
    <div className="container-shell py-8 sm:py-12">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Admin workspace</p>
          <h1 className="section-title mt-3">Marketplace overview</h1>
          <p className="mt-4 max-w-2xl leading-7 text-[#68766d]">
            A snapshot of the current harvest catalogue and upcoming batches.
          </p>
        </div>
        <span className="w-fit rounded-full bg-[#fff7e6] px-4 py-2 text-xs font-bold text-[#765b22]">
          Demo catalogue data · not live analytics
        </span>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          [Boxes, "Demo batch records", demoBatches.length],
          [PackageCheck, "Available listings", availableBatches.length],
          [Warehouse, "Available demo stock", `${totalAvailableKg.toLocaleString("en-US")} kg`],
          [MapPinned, "Districts represented", districtCount],
        ].map(([Icon, label, value]) => (
          <article key={label} className="rounded-[20px] border border-[#174f38]/10 bg-white p-5 shadow-[0_8px_24px_rgba(27,40,32,0.04)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-[#68766d]">{label}</p>
                <p className="mt-3 text-3xl font-black text-[#174f38]">{value}</p>
              </div>
              <span className="grid h-11 w-11 place-items-center rounded-full bg-[#edf4e9] text-[#2f7d4f]">
                <Icon size={20} />
              </span>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-7 grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <section className="rounded-[24px] border border-[#174f38]/10 bg-white p-6 shadow-[0_8px_24px_rgba(27,40,32,0.04)] sm:p-8">
          <p className="eyebrow">Catalogue mix</p>
          <h2 className="mt-2 text-2xl font-black text-[#174f38]">Batches by category</h2>
          <div className="mt-7 space-y-5">
            {categoryBreakdown.map(([category, count]) => (
              <div key={category}>
                <div className="mb-2 flex items-center justify-between gap-4 text-sm">
                  <span className="font-bold text-[#1b2820]">{category}</span>
                  <span className="text-[#68766d]">{count} {count === 1 ? "batch" : "batches"}</span>
                </div>
                <div
                  role="meter"
                  aria-label={`${category} catalogue share`}
                  aria-valuemin={0}
                  aria-valuemax={demoBatches.length}
                  aria-valuenow={count}
                  className="h-2.5 overflow-hidden rounded-full bg-[#edf4e9]"
                >
                  <div
                    className="h-full rounded-full bg-[#2f7d4f]"
                    style={{ width: `${(count / demoBatches.length) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="overflow-hidden rounded-[24px] border border-[#174f38]/10 bg-white shadow-[0_8px_24px_rgba(27,40,32,0.04)]">
          <div className="flex items-start gap-3 p-6 sm:p-8">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#edf4e9] text-[#2f7d4f]">
              <Sprout size={21} />
            </span>
            <div>
              <p className="eyebrow">Harvest schedule</p>
              <h2 className="mt-2 text-2xl font-black text-[#174f38]">Upcoming harvests</h2>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-y border-[#174f38]/10 bg-[#fbfcf8] text-xs uppercase tracking-wide text-[#68766d]">
                  <th scope="col" className="px-6 py-3 font-black">Batch</th>
                  <th scope="col" className="px-4 py-3 font-black">District</th>
                  <th scope="col" className="px-4 py-3 font-black">Harvest date</th>
                  <th scope="col" className="px-6 py-3 text-right font-black">Available</th>
                </tr>
              </thead>
              <tbody>
                {upcomingBatches.map((batch) => (
                  <tr key={batch.id} className="border-b border-[#174f38]/10 last:border-b-0">
                    <td className="px-6 py-4">
                      <Link href={`/batches/${batch.id}`} className="font-bold text-[#174f38] hover:text-[#2f7d4f]">
                        {batch.title}
                      </Link>
                      <span className="mt-1 block text-xs text-[#8a978e]">{batch.category}</span>
                    </td>
                    <td className="px-4 py-4 text-[#536259]">{batch.district}</td>
                    <td className="px-4 py-4 text-[#536259]">{formatDate(batch.harvestDate)}</td>
                    <td className="px-6 py-4 text-right font-bold text-[#174f38]">{batch.availableKg} kg</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="px-6 py-4 text-xs leading-5 text-[#8a978e] sm:px-8">
            Counts and schedule are calculated from static demo batches. User, order, payment, and operator analytics are not connected.
          </p>
        </section>
      </div>
    </div>
  );
}

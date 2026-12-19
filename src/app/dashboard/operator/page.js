import Link from "next/link";
import { ArrowRight, BadgeCheck, PackageCheck, ShoppingBasket, Sprout } from "lucide-react";

const operatorStats = [
  { label: "Active batches", icon: PackageCheck },
  { label: "Available stock", icon: Sprout },
  { label: "Pre-orders received", icon: ShoppingBasket },
];

export default function OperatorDashboardPage() {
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
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#765b22]">Status not connected</span>
          </div>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[#765b22]">
            Verification records are not available in this preview. Your verification status will appear here after account and operator review services are connected.
          </p>
        </div>
      </section>

      <div className="mt-7 grid gap-4 md:grid-cols-3">
        {operatorStats.map(({ label, icon: Icon }) => (
          <article key={label} className="rounded-[20px] border border-[#174f38]/10 bg-white p-5 shadow-[0_8px_24px_rgba(27,40,32,0.04)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-[#68766d]">{label}</p>
                <p className="mt-3 text-3xl font-black text-[#174f38]">—</p>
              </div>
              <span className="grid h-11 w-11 place-items-center rounded-full bg-[#edf4e9] text-[#2f7d4f]">
                <Icon size={20} />
              </span>
            </div>
            <p className="mt-4 text-xs leading-5 text-[#8a978e]">Shown when operator data is connected</p>
          </article>
        ))}
      </div>

      <section className="mt-7 rounded-[24px] border border-[#174f38]/10 bg-white p-6 shadow-[0_8px_24px_rgba(27,40,32,0.04)] sm:p-8">
        <p className="eyebrow">Farm activity</p>
        <h2 className="mt-2 text-2xl font-black text-[#174f38]">Your batches and reservations</h2>
        <div className="mt-6 rounded-2xl border border-dashed border-[#174f38]/20 bg-[#fbfcf8] px-5 py-10 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#edf4e9] text-[#2f7d4f]">
            <Sprout size={24} />
          </span>
          <h3 className="mt-4 text-lg font-black text-[#174f38]">No operator activity to show yet</h3>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[#68766d]">
            Batch and reservation information will appear here when operator accounts and farm data are connected.
          </p>
        </div>
      </section>
    </div>
  );
}

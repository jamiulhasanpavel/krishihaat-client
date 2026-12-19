import Link from "next/link";
import { ArrowRight, Clock3, PackageCheck, ShoppingBasket, WalletCards } from "lucide-react";

const overviewCards = [
  { label: "Active pre-orders", value: "—", description: "Available when account data is connected", icon: Clock3 },
  { label: "Completed orders", value: "—", description: "Your delivered harvests", icon: PackageCheck },
  { label: "Total spent", value: "—", description: "Payment history summary", icon: WalletCards },
];

export default function BuyerDashboardPage() {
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
        {overviewCards.map(({ label, value, description, icon: Icon }) => (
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
          <span className="rounded-full bg-[#fff7e6] px-3 py-1.5 text-xs font-bold text-[#765b22]">
            Account data not connected
          </span>
        </div>

        <div className="mt-6 rounded-2xl border border-dashed border-[#174f38]/20 bg-[#fbfcf8] px-5 py-10 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#edf4e9] text-[#2f7d4f]">
            <ShoppingBasket size={24} />
          </span>
          <h3 className="mt-4 text-lg font-black text-[#174f38]">No pre-orders to show yet</h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#68766d]">
            When order data is connected, your upcoming and recent harvest reservations will appear here.
          </p>
          <Link href="/batches" className="btn-primary mt-6">
            Find a harvest <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}

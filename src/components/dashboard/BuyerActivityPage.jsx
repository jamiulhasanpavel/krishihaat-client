import Link from "next/link";
import { ArrowRight, CreditCard, ShoppingBasket } from "lucide-react";

const pageContent = {
  orders: {
    label: "Orders",
    title: "My pre-orders",
    description: "Review your current and past harvest reservations.",
    emptyTitle: "No orders to show yet",
    emptyDescription: "Your pre-orders will appear here when order processing is connected.",
    icon: ShoppingBasket,
  },
  payments: {
    label: "Payment history",
    title: "Payment history",
    description: "Keep track of payments and receipts for your harvest orders.",
    emptyTitle: "No payment records yet",
    emptyDescription: "Payment records will appear here when payment processing is connected.",
    icon: CreditCard,
  },
};

export default function BuyerActivityPage({ type }) {
  const content = pageContent[type];
  const Icon = content.icon;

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
            <h2 className="mt-2 text-2xl font-black text-[#174f38]">{content.emptyTitle}</h2>
          </div>
          <span className="rounded-full bg-[#fff7e6] px-3 py-1.5 text-xs font-bold text-[#765b22]">
            Account data not connected
          </span>
        </div>

        <div className="mt-6 rounded-2xl border border-dashed border-[#174f38]/20 bg-[#fbfcf8] px-5 py-12 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#edf4e9] text-[#2f7d4f]">
            <Icon size={24} />
          </span>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-[#68766d]">{content.emptyDescription}</p>
          <p className="mt-2 text-xs leading-5 text-[#8a978e]">
            The pre-order form is currently a preview and does not create an order.
          </p>
          <Link href="/batches" className="btn-primary mt-6">
            Browse harvests <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}

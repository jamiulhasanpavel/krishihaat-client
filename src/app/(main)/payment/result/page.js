import Link from "next/link";
import { CheckCircle2, CircleAlert } from "lucide-react";
import PaymentResultToast from "@/components/payment/PaymentResultToast";

const paymentMessages = {
  paid: {
    title: "Payment successful",
    description: "Your payment is confirmed. You can review the order in your buyer dashboard.",
  },
  failed: {
    title: "Payment was not completed",
    description: "The payment could not be confirmed. Check your order status or try again later.",
  },
  cancelled: {
    title: "Payment cancelled",
    description: "The payment was cancelled. Your order details are available in the buyer dashboard.",
  },
};

export default async function PaymentResultPage({ searchParams }) {
  const { status, orderId } = await searchParams;
  const normalizedStatus = String(status || "").toLowerCase();
  const toastStatus = normalizedStatus === "valid" ? "paid" : normalizedStatus;
  const result = paymentMessages[toastStatus] || {
    title: "Payment status updated",
    description: "Check your buyer dashboard for the latest order and payment status.",
  };
  const Icon = toastStatus === "paid" ? CheckCircle2 : CircleAlert;

  return (
    <main className="bg-[#fbfcf8] py-16 sm:py-24">
      <PaymentResultToast status={toastStatus} />
      <div className="container-shell max-w-2xl">
        <section className="rounded-[24px] border border-[#174f38]/10 bg-white p-8 text-center shadow-[0_12px_35px_rgba(27,40,32,0.06)] sm:p-12">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#edf4e9] text-[#2f7d4f]">
            <Icon size={28} />
          </span>
          <h1 className="mt-5 text-3xl font-black text-[#174f38]">{result.title}</h1>
          <p className="mt-3 leading-7 text-[#68766d]">{result.description}</p>
          {typeof orderId === "string" && (
            <p className="mt-4 text-xs text-[#8a978e]">Order reference: {orderId}</p>
          )}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/dashboard/user/orders" className="btn-primary">View my orders</Link>
            <Link href="/batches" className="inline-flex min-h-11 items-center rounded-full border border-[#174f38]/15 px-5 font-bold text-[#174f38] hover:bg-[#edf4e9]">
              Browse harvests
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

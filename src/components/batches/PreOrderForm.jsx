"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Check, MapPin, PackageCheck, ShoppingBasket } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

export default function PreOrderForm({ batch }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [quantity, setQuantity] = useState(String(batch.minOrderKg));
  const [buyer, setBuyer] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    postcode: "",
    note: "",
  });
  const [isReviewing, setIsReviewing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitErrorStatus, setSubmitErrorStatus] = useState(0);
  const [createdOrderId, setCreatedOrderId] = useState("");
  const quantityNumber = Number(quantity);
  const quantityIsValid =
    Number.isInteger(quantityNumber) &&
    quantityNumber >= batch.minOrderKg &&
    quantityNumber <= batch.availableKg;
  const canPreOrder = batch.status === "open" && batch.availableKg > 0;
  const itemTotal = quantityNumber * batch.pricePerKg;
  const orderTotal = itemTotal + batch.deliveryCharge;

  if (isPending) {
    return (
      <main className="grid min-h-[60vh] place-items-center bg-[#fbfcf8]">
        <p role="status" className="text-sm font-bold text-[#174f38]">Checking your buyer account...</p>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="bg-[#fbfcf8] py-16 sm:py-24">
        <div className="container-shell max-w-2xl text-center">
          <div className="rounded-[24px] border border-[#174f38]/10 bg-white p-8 shadow-[0_12px_35px_rgba(27,40,32,0.06)] sm:p-12">
            <h1 className="text-2xl font-black text-[#174f38]">Sign in to place a pre-order</h1>
            <p className="mt-3 leading-7 text-[#68766d]">Buyer login is required for this harvest.</p>
            <Link href={`/login?next=${encodeURIComponent(`/batches/${batch.id}/order`)}`} className="btn-primary mt-7">
              Sign in as a buyer
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (session.user.role && session.user.role !== "user") {
    return (
      <main className="bg-[#fbfcf8] py-16 sm:py-24">
        <div className="container-shell max-w-2xl text-center">
          <div className="rounded-[24px] border border-[#174f38]/10 bg-white p-8 shadow-[0_12px_35px_rgba(27,40,32,0.06)] sm:p-12">
            <h1 className="text-2xl font-black text-[#174f38]">Only buyers can place orders</h1>
            <p className="mt-3 leading-7 text-[#68766d]">This account is signed in as {session.user.role}. Switch to a buyer account to pre-order.</p>
            <Link href={`/batches/${batch.id}`} className="btn-primary mt-7">Back to harvest details</Link>
          </div>
        </div>
      </main>
    );
  }

  function updateBuyer(event) {
    setBuyer((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function reviewPreOrder(event) {
    event.preventDefault();
    if (!quantityIsValid) return;
    setIsReviewing(true);
  }

  async function submitPreOrder() {
    setIsSubmitting(true);
    setSubmitMessage("");
    setSubmitErrorStatus(0);
    let order;

    try {
      const paymentReadiness = await apiFetch("/api/payments/readiness", {
        auth: true,
      });
      if (paymentReadiness?.available !== true) {
        setSubmitMessage(
          "Online payment is not configured yet. No order has been placed. Please contact the site administrator.",
        );
        return;
      }

      order = await apiFetch("/api/orders", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          batchId: batch.id,
          quantityKg: quantityNumber,
          buyerName: buyer.name,
          phone: buyer.phone,
          deliveryAddress: buyer.address,
          note: buyer.note,
        }),
      });
      setCreatedOrderId(order.id);
      toast.success("Order placed successfully.");

      const payment = await apiFetch("/api/payments/initiate", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          orderId: order.id,
          customerCity: buyer.city,
          customerPostcode: buyer.postcode,
        }),
      });

      if (payment?.status === "initiated" && payment.gatewayUrl) {
        window.location.assign(payment.gatewayUrl);
        return;
      }

      router.push("/dashboard/user/orders");
    } catch (error) {
      const orderMessage = order
        ? `Order ${order.id} was created, but checkout could not start. ${error.message}`
        : error.message;
      setSubmitMessage(orderMessage);
      setSubmitErrorStatus(error.status || 0);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!canPreOrder) {
    return (
      <main className="bg-[#fbfcf8] py-16 sm:py-24">
        <div className="container-shell max-w-2xl">
          <div className="rounded-[24px] border border-[#174f38]/10 bg-white p-8 text-center shadow-[0_12px_35px_rgba(27,40,32,0.06)] sm:p-12">
            <h1 className="text-2xl font-black text-[#174f38]">This harvest is unavailable</h1>
            <p className="mt-3 leading-7 text-[#68766d]">
              This batch is sold out or is not currently accepting pre-orders.
            </p>
            <Link href={`/batches/${batch.id}`} className="btn-primary mt-7">
              View harvest details
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-[#fbfcf8] py-8 sm:py-12">
      <div className="container-shell max-w-5xl">
        <Link href={`/batches/${batch.id}`} className="inline-flex items-center gap-2 text-sm font-bold text-[#174f38] hover:text-[#2f7d4f]">
          <ArrowLeft size={17} /> Back to harvest details
        </Link>

        <div className="mt-7 grid items-start gap-8 lg:grid-cols-[1fr_0.8fr]">
          <section className="rounded-[24px] border border-[#174f38]/10 bg-white p-6 shadow-[0_12px_35px_rgba(27,40,32,0.05)] sm:p-8">
            <p className="eyebrow">Reserve before harvest</p>
            <h1 className="mt-3 text-3xl font-black text-[#174f38]">Pre-order details</h1>
            <p className="mt-2 leading-7 text-[#68766d]">
              Choose your quantity and add delivery details for {batch.cropName}.
            </p>

            {!isReviewing ? (
              <form onSubmit={reviewPreOrder} className="mt-8 space-y-5">
                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-[#1b2820]">Quantity (kg)</span>
                  <input
                    type="number"
                    name="quantity"
                    min={batch.minOrderKg}
                    max={batch.availableKg}
                    step="1"
                    required
                    value={quantity}
                    onChange={(event) => setQuantity(event.target.value)}
                    aria-describedby="quantity-hint"
                    className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 outline-none focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15"
                  />
                  <span id="quantity-hint" className="mt-2 block text-xs text-[#68766d]">
                    Minimum {batch.minOrderKg} kg · {batch.availableKg} kg available
                  </span>
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-[#1b2820]">Full name</span>
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    maxLength={50}
                    required
                    value={buyer.name}
                    onChange={updateBuyer}
                    className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 outline-none focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-[#1b2820]">Phone number</span>
                  <input
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    maxLength={20}
                    required
                    value={buyer.phone}
                    onChange={updateBuyer}
                    placeholder="e.g. +880 1XXXXXXXXX"
                    className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 outline-none focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-[#1b2820]">Delivery address</span>
                  <textarea
                    name="address"
                    autoComplete="street-address"
                    maxLength={100}
                    required
                    rows={3}
                    value={buyer.address}
                    onChange={updateBuyer}
                    className="w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 py-3 outline-none focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15"
                  />
                </label>

                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-2 block text-sm font-bold text-[#1b2820]">City</span>
                    <input
                      type="text"
                      name="city"
                      required
                      minLength={2}
                      maxLength={50}
                      value={buyer.city}
                      onChange={updateBuyer}
                      className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 outline-none focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-2 block text-sm font-bold text-[#1b2820]">Postcode</span>
                    <input
                      type="text"
                      name="postcode"
                      inputMode="numeric"
                      pattern="[0-9]{4}"
                      maxLength={4}
                      required
                      value={buyer.postcode}
                      onChange={updateBuyer}
                      placeholder="4 digits"
                      className="h-12 w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 outline-none focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-[#1b2820]">Delivery note <span className="font-normal text-[#68766d]">(optional)</span></span>
                  <textarea
                    name="note"
                    rows={2}
                    value={buyer.note}
                    onChange={updateBuyer}
                    placeholder="Any directions for the delivery?"
                    className="w-full rounded-xl border border-[#174f38]/15 bg-[#fbfcf8] px-4 py-3 outline-none focus:border-[#2f7d4f] focus:ring-2 focus:ring-[#2f7d4f]/15"
                  />
                </label>

                <button type="submit" disabled={!quantityIsValid} className="btn-primary w-full disabled:pointer-events-none disabled:opacity-50">
                  Review pre-order <ArrowRight size={18} />
                </button>
                <p className="text-center text-xs leading-5 text-[#68766d]">
                  Payment is handled securely by SSLCommerz.
                </p>
              </form>
            ) : (
              <div className="mt-8">
                <div className="flex items-center gap-3 rounded-2xl bg-[#edf4e9] p-4 text-[#174f38]">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white"><Check size={20} /></span>
                  <div>
                    <h2 className="font-black">Review your details</h2>
                    <p className="mt-1 text-sm">Check everything before continuing.</p>
                  </div>
                </div>

                <dl className="mt-6 space-y-4 text-sm">
                  <div className="flex justify-between gap-4"><dt className="text-[#68766d]">Customer</dt><dd className="text-right font-bold text-[#1b2820]">{buyer.name}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-[#68766d]">Phone</dt><dd className="text-right font-bold text-[#1b2820]">{buyer.phone}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-[#68766d]">Quantity</dt><dd className="text-right font-bold text-[#1b2820]">{quantityNumber} kg</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-[#68766d]">Delivery address</dt><dd className="max-w-[65%] text-right font-bold text-[#1b2820]">{buyer.address}</dd></div>
                  <div className="flex justify-between gap-4 border-t border-[#174f38]/10 pt-4"><dt className="text-[#68766d]">Produce</dt><dd className="text-right font-bold text-[#1b2820]">৳{itemTotal}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-[#68766d]">Delivery</dt><dd className="text-right font-bold text-[#1b2820]">৳{batch.deliveryCharge}</dd></div>
                  <div className="flex justify-between gap-4 border-t border-[#174f38]/10 pt-4 text-base"><dt className="font-black text-[#174f38]">Estimated total</dt><dd className="font-black text-[#174f38]">৳{orderTotal}</dd></div>
                </dl>

                <p className="mt-6 rounded-xl bg-[#edf4e9] p-4 text-sm leading-6 text-[#174f38]">
                  Confirm to reserve this quantity and continue to secure payment.
                </p>

                {submitMessage && (
                  <p role="alert" className="mt-4 rounded-xl bg-[#fff7e6] p-4 text-sm leading-6 text-[#765b22]">
                    {submitMessage}
                    {createdOrderId && (
                      <> <Link href="/dashboard/user/orders" className="font-black underline">View your order</Link></>
                    )}
                    {submitErrorStatus === 401 && (
                      <> <Link href="/login" className="font-black underline">Sign in</Link></>
                    )}
                  </p>
                )}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <button type="button" onClick={() => setIsReviewing(false)} disabled={isSubmitting} className="inline-flex min-h-11 items-center gap-2 font-bold text-[#174f38] hover:text-[#2f7d4f] disabled:opacity-50">
                    <ArrowLeft size={17} /> Edit details
                  </button>
                  <button type="button" onClick={submitPreOrder} disabled={isSubmitting} className="btn-primary disabled:pointer-events-none disabled:opacity-60">
                    {isSubmitting ? "Submitting..." : "Place order and pay"} <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            )}
          </section>

          <aside className="rounded-[24px] border border-[#174f38]/10 bg-white p-6 shadow-[0_12px_35px_rgba(27,40,32,0.05)] sm:p-8">
            <p className="eyebrow">Your harvest</p>
            <h2 className="mt-3 text-2xl font-black text-[#174f38]">{batch.title}</h2>
            <p className="mt-2 text-sm text-[#68766d]">From {batch.farmName}</p>

            <div className="mt-6 flex items-start gap-3 border-t border-[#174f38]/10 pt-5">
              <MapPin size={19} className="mt-0.5 shrink-0 text-[#2f7d4f]" />
              <div><p className="text-xs font-bold text-[#68766d]">Farm district</p><p className="mt-1 font-black text-[#174f38]">{batch.district}</p></div>
            </div>
            <div className="mt-5 flex items-start gap-3">
              <PackageCheck size={19} className="mt-0.5 shrink-0 text-[#2f7d4f]" />
              <div><p className="text-xs font-bold text-[#68766d]">Minimum order</p><p className="mt-1 font-black text-[#174f38]">{batch.minOrderKg} kg</p></div>
            </div>

            <div className="mt-6 rounded-2xl bg-[#edf4e9] p-5">
              <div className="flex justify-between gap-4 text-sm"><span className="text-[#68766d]">Price per kg</span><strong className="text-[#174f38]">৳{batch.pricePerKg}</strong></div>
              <div className="mt-3 flex justify-between gap-4 text-sm"><span className="text-[#68766d]">Delivery charge</span><strong className="text-[#174f38]">৳{batch.deliveryCharge}</strong></div>
              <div className="mt-4 flex items-center gap-2 border-t border-[#174f38]/10 pt-4 text-xs leading-5 text-[#68766d]">
                <ShoppingBasket size={16} className="shrink-0 text-[#2f7d4f]" />
                Final total is estimated from your selected quantity and delivery charge.
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

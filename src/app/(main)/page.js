"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ShoppingBasket, CreditCard, Truck, SearchCheck, ShieldCheck, Sprout } from "lucide-react";
import BatchCard from "@/components/batches/BatchCard";
import { demoCrops } from "@/constants/demoData";
import { apiFetch } from "@/lib/api";

export default function HomePage() {
  const [batches, setBatches] = useState([]);
  const [batchesLoading, setBatchesLoading] = useState(true);
  const [batchError, setBatchError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    apiFetch("/api/batches?limit=9&sort=harvest-asc", { signal: controller.signal })
      .then((data) => setBatches(data?.items || []))
      .catch((error) => {
        if (error.name !== "AbortError") setBatchError(error.message);
      })
      .finally(() => setBatchesLoading(false));

    return () => controller.abort();
  }, []);

  return (
    <>
      <section className="relative isolate min-h-[680px] overflow-hidden bg-[#174f38] text-white">
        <Image
          src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1800&q=85"
          alt="Green farm field"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_35%,rgba(243,187,69,0.18),transparent_28%),linear-gradient(90deg,rgba(12,54,37,0.96),rgba(23,79,56,0.45))]" />
        <div className="container-shell relative flex min-h-[680px] items-center py-20">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-3xl">
            <p className="eyebrow !text-[#f7cf78]">Harvest with confidence</p>
            <h1 className="mt-5 text-5xl font-black leading-[1.03] tracking-tight sm:text-6xl lg:text-[78px]">
              Pre-order this season&apos;s harvest, <span className="text-[#f3bb45]">straight from the farmer.</span>
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-[#dce8df] sm:text-xl">
              Discover verified farm batches, reserve fresh produce before harvest, and help farmers grow with guaranteed demand.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/batches" className="btn-primary">Browse Harvests <ArrowRight size={18} /></Link>
              <Link href="/register" className="btn-secondary">Sell Your Harvest</Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-20">
        <div className="container-shell">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="eyebrow">Fresh & available</p>
              <h2 className="section-title mt-3">Open Harvest Batches</h2>
            </div>
            <Link href="/batches" className="hidden items-center gap-2 font-black text-[#174f38] sm:flex">View all <ArrowRight size={18} /></Link>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {batches.map((batch, index) => <BatchCard key={batch.id} batch={batch} index={index} />)}
          </div>
          {batchesLoading && (
            <p role="status" className="mt-8 text-center text-sm font-bold text-[#68766d]">
              Loading available harvests...
            </p>
          )}
          {!batchesLoading && batchError && (
            <p role="alert" className="mt-8 rounded-xl bg-[#fff7e6] p-4 text-center text-sm text-[#765b22]">
              Available harvests could not be loaded: {batchError}
            </p>
          )}
          {!batchesLoading && !batchError && batches.length === 0 && (
            <p className="mt-8 text-center text-sm text-[#68766d]">
              No open harvests are listed right now. Check back soon.
            </p>
          )}
        </div>
      </section>

      <section className="bg-[#edf4e9] py-20">
        <div className="container-shell">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Simple by nature</p>
            <h2 className="section-title mt-3">How KrishiHaat Works</h2>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [SearchCheck, "01", "Choose a Harvest", "Browse verified batches from trusted farmer groups."],
              [ShoppingBasket, "02", "Pre-order in kg", "Reserve exactly the quantity your family needs."],
              [CreditCard, "03", "Pay Securely", "Use SSLCommerz for safe, traceable payments."],
              [Truck, "04", "Get It Delivered", "Receive fresh produce after it is harvested."],
            ].map(([Icon, number, title, text], index) => (
              <motion.div key={title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.09 }} className="rounded-[22px] border border-[#174f38]/10 bg-white p-6">
                <div className="flex items-center justify-between">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-[#174f38] text-white"><Icon size={22} /></span>
                  <span className="text-sm font-black text-[#a2afa6]">{number}</span>
                </div>
                <h3 className="mt-5 text-xl font-black text-[#174f38]">{title}</h3>
                <p className="mt-2 leading-7 text-[#68766d]">{text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container-shell grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="relative h-[440px] overflow-hidden rounded-[28px]">
            <Image src="https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&w=1000&q=85" alt="Fresh produce in a farm basket" fill sizes="(max-width: 1024px) 100vw, 45vw" className="object-cover" />
          </div>
          <div>
            <p className="eyebrow">Why buy direct</p>
            <h2 className="section-title mt-3">More value for farmers. More trust for families.</h2>
            <p className="mt-5 max-w-xl leading-8 text-[#68766d]">Every pre-order confirms demand before harvest, reduces waste, and shortens the path between the people who grow food and the people who enjoy it.</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#174f38]/10 p-5"><ShieldCheck className="text-[#2f7d4f]" /><h3 className="mt-3 font-black text-[#174f38]">Verified operators</h3><p className="mt-1 text-sm leading-6 text-[#68766d]">Farmer groups are checked before they sell.</p></div>
              <div className="rounded-2xl border border-[#174f38]/10 p-5"><Sprout className="text-[#2f7d4f]" /><h3 className="mt-3 font-black text-[#174f38]">Season-first produce</h3><p className="mt-1 text-sm leading-6 text-[#68766d]">Reserve fresh harvest at the right time.</p></div>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-20">
        <div className="container-shell">
          <div className="text-center"><p className="eyebrow">Crops in season</p><h2 className="section-title mt-3">Popular this month</h2></div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {demoCrops.map((crop) => (
              <Link href={`/batches?search=${encodeURIComponent(crop.name)}`} key={crop.id} className="group overflow-hidden rounded-[22px] border border-[#174f38]/10 bg-white">
                <div className="relative h-44"><Image src={crop.image} alt={crop.name} fill sizes="(max-width: 640px) 100vw, 25vw" className="object-cover transition duration-500 group-hover:scale-105" /></div>
                <div className="p-5"><p className="text-xs font-bold text-[#2f7d4f]">{crop.category}</p><h3 className="mt-1 text-lg font-black text-[#174f38]">{crop.name}</h3></div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

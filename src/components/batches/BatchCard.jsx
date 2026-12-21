"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, CalendarDays, MapPin, PackageCheck } from "lucide-react";
import BatchProgress from "@/components/batches/BatchProgress";

export default function BatchCard({ batch, index = 0 }) {
  const soldOut = batch.availableKg <= 0;
  const formattedDate = new Date(batch.harvestDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const imageSrc = batch.image || "https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&w=900&q=85";

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.24) }}
      whileHover={{ y: -4 }}
      className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-[#174f38]/10 bg-white shadow-[0_10px_28px_rgba(27,40,32,0.07)] transition-[border-color,box-shadow] duration-300 hover:border-[#2f7d4f]/30 hover:shadow-[0_18px_38px_rgba(27,40,32,0.12)]"
    >
      <div className="relative h-52 overflow-hidden bg-[#edf2e9]">
        <Image src={imageSrc} alt={batch.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#123929]/50 via-transparent to-transparent" />
        <span className="absolute left-4 bottom-4 rounded-full border border-white/40 bg-white/95 px-3.5 py-2 text-xs font-black text-[#174f38] shadow-sm">
          {batch.cropName}
        </span>
        <span className="absolute right-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-black text-[#174f38] shadow-sm">
          {batch.category}
        </span>
        {soldOut && (
          <span className="absolute left-4 top-4 rounded-full bg-[#b54a3a] px-3 py-1.5 text-xs font-black text-white shadow-sm">
            Sold Out
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="min-h-14 text-xl font-black leading-7 text-[#1b2820]">{batch.title}</h3>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-[#68766d]">
          <BadgeCheck size={16} className="shrink-0 text-[#2f7d4f]" />
          <span className="truncate">{batch.farmName}</span>
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm text-[#68766d]">
          <span className="flex items-center gap-2">
            <MapPin size={16} className="shrink-0 text-[#2f7d4f]" />
            <span className="truncate">{batch.district}</span>
          </span>
          <span className="flex items-center gap-2">
            <CalendarDays size={16} className="shrink-0 text-[#2f7d4f]" />
            <span className="truncate">{formattedDate}</span>
          </span>
        </div>
        <div className="mt-5">
          {Number(batch.totalKg) > 0 ? (
            <BatchProgress batch={batch} />
          ) : (
            <p className="flex items-center gap-2 border-t border-[#174f38]/10 pt-3 text-sm font-bold text-[#174f38]">
              <PackageCheck size={17} className="text-[#2f7d4f]" />
              {batch.availableKg} kg available
            </p>
          )}
        </div>
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-[#174f38]/10 pt-5">
          <div>
            <p className="text-xs font-bold text-[#68766d]">Price per kg</p>
            <p className="mt-1 text-2xl font-black leading-none text-[#174f38]">
              ৳{batch.pricePerKg}<span className="ml-1 text-sm font-bold">/kg</span>
            </p>
          </div>
          <Link
            href={`/batches/${batch.id}`}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#174f38] px-5 text-sm font-black text-white transition hover:bg-[#2f7d4f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f7d4f]"
          >
            View details <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { CalendarDays, MapPin, PackageCheck, ArrowUpRight } from "lucide-react";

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
      whileHover={{ y: -6 }}
      className="group flex h-full flex-col overflow-hidden rounded-[24px] border border-[#174f38]/10 bg-white shadow-[0_12px_35px_rgba(27,40,32,0.07)]"
    >
      <div className="relative h-56 overflow-hidden bg-[#edf2e9]">
        <Image src={imageSrc} alt={batch.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />
        {soldOut && <span className="absolute left-4 top-4 rounded-full bg-[#b54a3a] px-3 py-1.5 text-xs font-black text-white">Sold Out</span>}
        <span className="absolute right-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-black text-[#174f38]">{batch.category}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm font-bold text-[#2f7d4f]">{batch.cropName}</p>
        <h3 className="mt-1 min-h-14 text-xl font-black leading-7 text-[#1b2820]">{batch.title}</h3>
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-[#68766d]">
          <span className="flex items-center gap-2"><MapPin size={16} className="text-[#2f7d4f]" />{batch.district}</span>
          <span className="flex items-center gap-2"><CalendarDays size={16} className="text-[#2f7d4f]" />{formattedDate}</span>
        </div>
        <div className="mt-5 flex items-end justify-between border-t border-[#174f38]/10 pt-4">
          <div>
            <p className="text-xs text-[#68766d]">Available</p>
            <p className="mt-1 flex items-center gap-1.5 font-black text-[#174f38]"><PackageCheck size={17} />{batch.availableKg} kg</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-[#68766d]">Price</p>
            <p className="mt-1 text-lg font-black text-[#174f38]">৳{batch.pricePerKg}<span className="text-xs font-bold">/kg</span></p>
          </div>
        </div>
        <p className="mt-4 text-sm text-[#68766d]">By <strong className="text-[#1b2820]">{batch.farmName}</strong></p>
        <Link href={`/batches/${batch.id}`} className="mt-5 flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#174f38]/15 font-black text-[#174f38] transition hover:border-[#174f38] hover:bg-[#174f38] hover:text-white">
          View Details <ArrowUpRight size={17} />
        </Link>
      </div>
    </motion.article>
  );
}

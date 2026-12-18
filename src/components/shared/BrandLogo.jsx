import Link from "next/link";
import { Leaf } from "lucide-react";

export default function BrandLogo({ inverted = false }) {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="KrishiHaat home">
      <span className={`grid h-10 w-10 place-items-center rounded-full ${inverted ? "bg-white text-[#174f38]" : "bg-[#174f38] text-white"}`}>
        <Leaf size={21} strokeWidth={2.4} />
      </span>
      <span className={`text-xl font-black tracking-tight ${inverted ? "text-white" : "text-[#174f38]"}`}>
        KrishiHaat
      </span>
    </Link>
  );
}

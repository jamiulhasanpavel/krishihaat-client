import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import BrandLogo from "./BrandLogo";

const cropCategories = ["Fruit", "Vegetable", "Rice & Grain", "Honey & Dairy", "Spice", "Fish"];

export default function Footer() {
  return (
    <footer className="bg-[#123929] text-white">
      <div className="container-shell grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <BrandLogo inverted />
          <p className="mt-5 max-w-xs leading-7 text-[#d1dfd5]">Fresh harvest, fair price, and a direct relationship from Bangladeshi farm to family.</p>
        </div>
        <div>
          <h3 className="mb-4 font-black">Explore</h3>
          <div className="flex flex-col gap-3 text-sm text-[#d1dfd5]">
            <Link href="/batches">Harvest Batches</Link>
            <Link href="/#how-it-works">How It Works</Link>
            <Link href="/ai-assistant">AI Assistant</Link>
          </div>
        </div>
        <div>
          <h3 className="mb-4 font-black">Crop Categories</h3>
          <div className="flex flex-col gap-3 text-sm text-[#d1dfd5]">
            {cropCategories.map((category) => (
              <Link
                key={category}
                href={`/batches?category=${encodeURIComponent(category)}`}
                className="transition hover:text-white"
              >
                {category}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <h3 className="mb-4 font-black">Contact</h3>
          <div className="space-y-3 text-sm text-[#d1dfd5]">
            <p className="flex items-center gap-2"><Mail size={16} /> hello@krishihaat.com</p>
            <p className="flex items-center gap-2"><Phone size={16} /> +880 1700 000000</p>
            <p className="flex items-start gap-2"><MapPin size={16} className="mt-0.5" /> Dhaka, Bangladesh</p>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-shell flex flex-col gap-3 py-5 text-sm text-[#b9cbbf] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} KrishiHaat. All rights reserved.</p>
          <div className="flex gap-4"><a href="#">Facebook</a><a href="#">Instagram</a><a href="#" aria-label="X">X</a></div>
        </div>
      </div>
    </footer>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Bot, ChevronDown, LayoutDashboard, LogOut } from "lucide-react";
import BrandLogo from "./BrandLogo";

const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvest Batches" },
  { href: "/ai-assistant", label: "AI Assistant", icon: Bot },
  { href: "/about", label: "About" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#174f38]/10 bg-white/95 backdrop-blur">
      <nav className="container-shell flex h-20 items-center justify-between">
        <BrandLogo />

        <div className="hidden items-center gap-7 lg:flex">
          {publicLinks.map((link) => {
            const active = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 text-sm font-bold transition ${active ? "text-[#174f38]" : "text-[#5f6d64] hover:text-[#174f38]"}`}
              >
                {Icon && <Icon size={17} />}
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <Link href="/login" className="px-4 py-2 text-sm font-bold text-[#174f38]">Login</Link>
          <Link href="/register" className="btn-primary min-h-11 px-5 py-2">Register</Link>
        </div>

        <button
          type="button"
          className="grid h-11 w-11 place-items-center rounded-full border border-[#174f38]/15 text-[#174f38] lg:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-[#174f38]/10 bg-white px-6 py-5 lg:hidden">
          <div className="mx-auto flex max-w-xl flex-col gap-1">
            {publicLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-4 py-3 font-bold text-[#174f38] hover:bg-[#edf5ed]"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Link href="/login" className="rounded-full border border-[#174f38]/20 px-4 py-3 text-center font-bold text-[#174f38]">Login</Link>
              <Link href="/register" className="btn-primary px-4 py-3">Register</Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

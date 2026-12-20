"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, Bot, LayoutDashboard, LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import BrandLogo from "./BrandLogo";

const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvest Batches" },
  { href: "/ai-assistant", label: "AI Assistant", icon: Bot },
  { href: "/about", label: "About" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const { data: session, isPending } = authClient.useSession();

  async function handleSignOut() {
    setAuthMessage("");
    try {
      const result = await authClient.signOut();
      if (result.error) {
        setAuthMessage(result.error.message || "Could not sign out. Please try again.");
        return;
      }

      setOpen(false);
      router.replace("/");
      router.refresh();
    } catch (error) {
      setAuthMessage(error instanceof Error ? error.message : "Could not sign out. Please try again.");
    }
  }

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
          {isPending ? (
            <span className="text-sm text-[#68766d]" role="status">Loading account...</span>
          ) : session ? (
            <>
              <span className="max-w-40 truncate text-sm font-bold text-[#174f38]">{session.user.name}</span>
              <Link href="/dashboard" className="inline-flex items-center gap-2 px-3 py-2 text-sm font-bold text-[#174f38]">
                <LayoutDashboard size={17} /> Dashboard
              </Link>
              <button type="button" onClick={handleSignOut} className="inline-flex items-center gap-2 px-3 py-2 text-sm font-bold text-[#174f38]">
                <LogOut size={17} /> Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="px-4 py-2 text-sm font-bold text-[#174f38]">Login</Link>
              <Link href="/register" className="btn-primary min-h-11 px-5 py-2">Register</Link>
            </>
          )}
          {authMessage && <span role="alert" className="text-sm text-[#b54a3a]">{authMessage}</span>}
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
            {isPending ? (
              <p className="mt-3 px-4 py-3 text-sm text-[#68766d]" role="status">Loading account...</p>
            ) : session ? (
              <div className="mt-3 grid grid-cols-2 gap-3">
                <Link href="/dashboard" onClick={() => setOpen(false)} className="inline-flex items-center justify-center gap-2 rounded-full border border-[#174f38]/20 px-4 py-3 text-center font-bold text-[#174f38]">
                  <LayoutDashboard size={17} /> Dashboard
                </Link>
                <button type="button" onClick={handleSignOut} className="inline-flex items-center justify-center gap-2 rounded-full border border-[#174f38]/20 px-4 py-3 font-bold text-[#174f38]">
                  <LogOut size={17} /> Sign out
                </button>
              </div>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-3">
                <Link href="/login" onClick={() => setOpen(false)} className="rounded-full border border-[#174f38]/20 px-4 py-3 text-center font-bold text-[#174f38]">Login</Link>
                <Link href="/register" onClick={() => setOpen(false)} className="btn-primary px-4 py-3">Register</Link>
              </div>
            )}
            {authMessage && <p className="mt-3 text-sm text-[#b54a3a]" role="alert">{authMessage}</p>}
          </div>
        </div>
      )}
    </header>
  );
}

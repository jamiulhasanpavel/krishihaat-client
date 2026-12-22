"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, Bot, ChevronDown, LayoutDashboard, LogOut } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import BrandLogo from "./BrandLogo";

const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvest Batches" },
  { href: "/ai-assistant", label: "AI Assistant", icon: Bot },
  { href: "/#how-it-works", label: "How It Works" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const { data: session, isPending } = authClient.useSession();
  const profileName = session?.user?.name?.trim() || "My account";
  const profileInitials = profileName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  const profileType = session?.user?.role === "admin"
    ? "Admin"
    : session?.user?.accountType === "operator"
      ? "Farmer / Operator"
      : "Buyer";

  async function handleSignOut() {
    setAuthMessage("");
    try {
      const result = await authClient.signOut();
      if (result.error) {
        setAuthMessage(result.error.message || "Could not sign out. Please try again.");
        toast.error(result.error.message || "Could not sign out. Please try again.");
        return;
      }

      setOpen(false);
      toast.success("Signed out successfully.");
      router.replace("/");
      router.refresh();
    } catch (error) {
      setAuthMessage(error instanceof Error ? error.message : "Could not sign out. Please try again.");
      toast.error(error instanceof Error ? error.message : "Could not sign out. Please try again.");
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
            <details className="group relative">
              <summary
                aria-label={`Open ${profileName} profile menu`}
                className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-full border border-[#174f38]/15 bg-white py-1 pl-1 pr-3 text-[#174f38] transition hover:bg-[#edf4e9]"
              >
                <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-full bg-[#174f38] text-xs font-black text-white">
                  {profileInitials}
                </span>
                <span className="max-w-36 truncate text-sm font-bold">{profileName}</span>
                <ChevronDown aria-hidden="true" size={16} className="transition group-open:rotate-180" />
              </summary>
              <div className="absolute right-0 top-full z-50 mt-3 w-72 overflow-hidden rounded-2xl border border-[#174f38]/10 bg-white shadow-[0_18px_48px_rgba(27,40,32,0.16)]">
                <div className="border-b border-[#174f38]/10 bg-[#f7f9f4] p-4">
                  <p className="truncate font-black text-[#174f38]">{profileName}</p>
                  {session.user.email && <p className="mt-1 truncate text-sm text-[#68766d]">{session.user.email}</p>}
                  <span className="mt-3 inline-flex rounded-full bg-[#edf4e9] px-3 py-1 text-xs font-bold text-[#174f38]">
                    {profileType}
                  </span>
                </div>
                <div className="p-2">
                  <Link href="/dashboard" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-[#174f38] transition hover:bg-[#edf4e9]">
                    <LayoutDashboard size={17} /> Dashboard
                  </Link>
                  <button type="button" onClick={handleSignOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-[#174f38] transition hover:bg-[#edf4e9]">
                    <LogOut size={17} /> Sign out
                  </button>
                </div>
              </div>
            </details>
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
              <>
                <div className="mt-3 flex items-center gap-3 rounded-2xl bg-[#edf4e9] p-4">
                  <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#174f38] text-sm font-black text-white">
                    {profileInitials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-black text-[#174f38]">{profileName}</p>
                    {session.user.email && <p className="truncate text-sm text-[#68766d]">{session.user.email}</p>}
                    <p className="mt-1 text-xs font-bold text-[#2f7d4f]">{profileType}</p>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <Link href="/dashboard" onClick={() => setOpen(false)} className="inline-flex items-center justify-center gap-2 rounded-full border border-[#174f38]/20 px-4 py-3 text-center font-bold text-[#174f38]">
                    <LayoutDashboard size={17} /> Dashboard
                  </Link>
                  <button type="button" onClick={handleSignOut} className="inline-flex items-center justify-center gap-2 rounded-full border border-[#174f38]/20 px-4 py-3 font-bold text-[#174f38]">
                    <LogOut size={17} /> Sign out
                  </button>
                </div>
              </>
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

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CirclePlus, ClipboardList, CreditCard, Home, LayoutDashboard, LogOut, Menu, PackageCheck, ReceiptText, ShoppingBasket, ShieldCheck, Sprout, Store, Users, X } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import BrandLogo from "@/components/shared/BrandLogo";

const workspaces = [
  { role: "user", href: "/dashboard/user", label: "Buyer", icon: ShoppingBasket },
  { role: "operator", href: "/dashboard/operator", label: "Farmer / Operator", icon: Sprout },
  { role: "admin", href: "/dashboard/admin", label: "Admin", icon: ShieldCheck },
];

const buyerLinks = [
  { href: "/dashboard/user/orders", label: "Orders", icon: ReceiptText },
  { href: "/dashboard/user/payments", label: "Payment history", icon: CreditCard },
];

const operatorLinks = [
  { href: "/dashboard/operator/add-batch", label: "Add batch", icon: CirclePlus },
  { href: "/dashboard/operator/batches", label: "Manage batches", icon: PackageCheck },
  { href: "/dashboard/operator/orders", label: "Buyer orders", icon: ClipboardList },
];

const adminLinks = [
  { href: "/dashboard/admin/users", label: "Manage users", icon: Users },
  { href: "/dashboard/admin/crops", label: "Manage crops", icon: Sprout },
  { href: "/dashboard/admin/batches", label: "All batches", icon: PackageCheck },
  { href: "/dashboard/admin/transactions", label: "Transactions", icon: ReceiptText },
];

function getActiveRole(pathname) {
  if (pathname.startsWith("/dashboard/operator")) return "operator";
  if (pathname.startsWith("/dashboard/admin")) return "admin";
  return "user";
}

export default function DashboardShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const { data: session, isPending } = authClient.useSession();
  const role = session?.user?.role || "user";
  const profileName = session?.user?.name?.trim() || "My account";
  const profileInitials = profileName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  const activeRole = getActiveRole(pathname);
  const activeWorkspace = workspaces.find((workspace) => workspace.role === activeRole);
  const availableWorkspaces = workspaces.filter((workspace) => (
    role === "admin" || workspace.role === "user" || workspace.role === role
  ));

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login");
      return;
    }

    if (session && activeRole !== "user" && role !== "admin" && activeRole !== role) {
      router.replace("/dashboard");
    }
  }, [activeRole, isPending, role, router, session]);

  async function handleSignOut() {
    setAuthMessage("");
    try {
      const result = await authClient.signOut();
      if (result.error) {
        setAuthMessage(result.error.message || "Could not sign out. Please try again.");
        toast.error(result.error.message || "Could not sign out. Please try again.");
        return;
      }

      toast.success("Signed out successfully.");
      router.replace("/");
      router.refresh();
    } catch (error) {
      setAuthMessage(error instanceof Error ? error.message : "Could not sign out. Please try again.");
      toast.error(error instanceof Error ? error.message : "Could not sign out. Please try again.");
    }
  }

  const activeRoleIsUnauthorized =
    session &&
    activeRole !== "user" &&
    role !== "admin" &&
    activeRole !== role;

  if (isPending || !session || activeRoleIsUnauthorized) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f7f9f4] px-4">
        <p role="status" className="text-sm font-bold text-[#174f38]">Checking your KrishiHaat session...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f9f4]">
      <header className="sticky top-0 z-40 border-b border-[#174f38]/10 bg-white/95 backdrop-blur">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="grid h-10 w-10 place-items-center rounded-xl border border-[#174f38]/15 text-[#174f38] lg:hidden"
              aria-label={mobileMenuOpen ? "Close dashboard menu" : "Open dashboard menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <BrandLogo />
          </div>
          <div className="flex items-center gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#174f38] text-xs font-black text-white">
                {profileInitials}
              </span>
              <span className="hidden max-w-48 truncate text-sm font-bold text-[#174f38] md:inline">
                {profileName}
              </span>
            </div>
            <button type="button" onClick={handleSignOut} className="inline-flex items-center gap-2 rounded-full border border-[#174f38]/15 px-3 py-2 text-sm font-bold text-[#174f38] transition hover:bg-[#edf4e9]">
              <LogOut size={16} /> <span className="hidden sm:inline">Sign out</span>
            </button>
            {pathname !== "/dashboard" && (
              <span className="hidden text-sm font-bold text-[#174f38] sm:inline">
                {activeWorkspace?.label || "Buyer"} workspace
              </span>
            )}
            <Link href="/" className="inline-flex items-center gap-2 rounded-full border border-[#174f38]/15 px-4 py-2 text-sm font-bold text-[#174f38] transition hover:bg-[#edf4e9]">
              <Home size={16} /> <span className="hidden sm:inline">Marketplace</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="flex min-h-[calc(100vh-4rem)]">
        <aside
          className={`${mobileMenuOpen ? "block" : "hidden"} absolute inset-x-0 top-16 z-30 border-b border-[#174f38]/10 bg-white p-4 lg:static lg:block lg:w-72 lg:shrink-0 lg:border-b-0 lg:border-r lg:p-6`}
        >
          <nav aria-label="Dashboard workspaces" className="space-y-2">
            <p className="px-3 pb-2 text-xs font-black uppercase tracking-[0.14em] text-[#8a978e]">Workspaces</p>
            {availableWorkspaces.map(({ role: workspaceRole, href, label, icon: Icon }) => {
              const isActive = workspaceRole === activeRole && pathname !== "/dashboard";

              return (
                <Link
                  key={workspaceRole}
                  href={href}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition ${
                    isActive ? "bg-[#174f38] text-white" : "text-[#536259] hover:bg-[#edf4e9] hover:text-[#174f38]"
                  }`}
                >
                  <Icon size={19} /> {label}
                </Link>
              );
            })}
            {activeRole === "user" && (
              <>
                <div className="my-4 border-t border-[#174f38]/10" />
                <p className="px-3 pb-2 text-xs font-black uppercase tracking-[0.14em] text-[#8a978e]">Buyer account</p>
                {buyerLinks.map(({ href, label, icon: Icon }) => {
                  const isActive = pathname === href;

                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setMobileMenuOpen(false)}
                      aria-current={isActive ? "page" : undefined}
                      className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition ${
                        isActive ? "bg-[#174f38] text-white" : "text-[#536259] hover:bg-[#edf4e9] hover:text-[#174f38]"
                      }`}
                    >
                      <Icon size={19} /> {label}
                    </Link>
                  );
                })}
              </>
            )}
            {activeRole === "operator" && (
              <>
                <div className="my-4 border-t border-[#174f38]/10" />
                <p className="px-3 pb-2 text-xs font-black uppercase tracking-[0.14em] text-[#8a978e]">Farm tools</p>
                {operatorLinks.map(({ href, label, icon: Icon }) => {
                  const isActive = pathname === href;

                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setMobileMenuOpen(false)}
                      aria-current={isActive ? "page" : undefined}
                      className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition ${
                        isActive ? "bg-[#174f38] text-white" : "text-[#536259] hover:bg-[#edf4e9] hover:text-[#174f38]"
                      }`}
                    >
                      <Icon size={19} /> {label}
                    </Link>
                  );
                })}
              </>
            )}
            {activeRole === "admin" && (
              <>
                <div className="my-4 border-t border-[#174f38]/10" />
                <p className="px-3 pb-2 text-xs font-black uppercase tracking-[0.14em] text-[#8a978e]">Marketplace tools</p>
                {adminLinks.map(({ href, label, icon: Icon }) => {
                  const isActive = pathname === href;

                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setMobileMenuOpen(false)}
                      aria-current={isActive ? "page" : undefined}
                      className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition ${
                        isActive ? "bg-[#174f38] text-white" : "text-[#536259] hover:bg-[#edf4e9] hover:text-[#174f38]"
                      }`}
                    >
                      <Icon size={19} /> {label}
                    </Link>
                  );
                })}
              </>
            )}
            <div className="my-4 border-t border-[#174f38]/10" />
            <Link
              href="/dashboard/profile"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition ${
                pathname === "/dashboard/profile" ? "bg-[#edf4e9] text-[#174f38]" : "text-[#536259] hover:bg-[#edf4e9] hover:text-[#174f38]"
              }`}
            >
              <Users size={19} /> Profile
            </Link>
            <Link
              href="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              aria-current={pathname === "/dashboard" ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition ${
                pathname === "/dashboard" ? "bg-[#edf4e9] text-[#174f38]" : "text-[#536259] hover:bg-[#edf4e9] hover:text-[#174f38]"
              }`}
            >
              <LayoutDashboard size={19} /> Dashboard home
            </Link>
            <Link
              href="/batches"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-[#536259] transition hover:bg-[#edf4e9] hover:text-[#174f38]"
            >
              <Store size={19} /> Browse harvests
            </Link>
          </nav>
          {session.user.accountType === "operator" && role !== "operator" && (
            <p className="mt-8 rounded-xl bg-[#fff7e6] p-3 text-xs leading-5 text-[#765b22]">
              Your operator access request is pending approval. Operator tools are not enabled yet.
            </p>
          )}
          <p className="mt-4 rounded-xl bg-[#edf4e9] p-3 text-xs leading-5 text-[#536259]">
            Harvest listings, buyer orders, operator batches, crop management, and admin verification use live backend data.
          </p>
          {authMessage && <p className="mt-4 text-sm text-[#b54a3a]" role="alert">{authMessage}</p>}
        </aside>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}

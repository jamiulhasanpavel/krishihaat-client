"use client";

import Link from "next/link";
import { ShieldCheck, ShoppingBasket, Sprout } from "lucide-react";
import { authClient } from "@/lib/auth-client";

const workspaces = [
  {
    role: "user",
    href: "/dashboard/user",
    title: "Buyer workspace",
    description: "Manage your harvest pre-orders and payment history.",
    icon: ShoppingBasket,
  },
  {
    role: "operator",
    href: "/dashboard/operator",
    title: "Farmer / operator workspace",
    description: "Manage farm batches and track customer reservations.",
    icon: Sprout,
  },
  {
    role: "admin",
    href: "/dashboard/admin",
    title: "Admin workspace",
    description: "Review platform activity and manage the marketplace.",
    icon: ShieldCheck,
  },
];

export default function DashboardHomePage() {
  const { data: session } = authClient.useSession();
  const role = session?.user?.role || "user";
  const availableWorkspaces = workspaces.filter((workspace) => (
    role === "admin" || workspace.href === "/dashboard/user" || workspace.role === role
  ));

  return (
    <div className="container-shell py-10 sm:py-14">
      <p className="eyebrow">KrishiHaat workspace</p>
      <h1 className="section-title mt-3">Welcome, {session?.user?.name || "farmer or buyer"}</h1>
      <p className="mt-4 max-w-2xl leading-7 text-[#68766d]">
        Choose an available workspace. Your account permissions are managed by KrishiHaat.
      </p>

      {session?.user?.accountType === "operator" && role !== "operator" && (
        <p role="status" className="mt-6 max-w-2xl rounded-2xl bg-[#fff7e6] p-4 text-sm leading-6 text-[#765b22]">
          Your operator access request is pending approval. You can use the buyer workspace while operator tools remain disabled.
        </p>
      )}

      <div className="mt-8 grid gap-5 xl:grid-cols-3">
        {availableWorkspaces.map(({ href, title, description, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="group rounded-[22px] border border-[#174f38]/10 bg-white p-6 shadow-[0_12px_35px_rgba(27,40,32,0.05)] transition hover:-translate-y-1 hover:border-[#2f7d4f]/35"
          >
            <span className="grid h-12 w-12 place-items-center rounded-full bg-[#edf4e9] text-[#2f7d4f] transition group-hover:bg-[#174f38] group-hover:text-white">
              <Icon size={22} />
            </span>
            <h2 className="mt-5 text-xl font-black text-[#174f38]">{title}</h2>
            <p className="mt-2 leading-7 text-[#68766d]">{description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

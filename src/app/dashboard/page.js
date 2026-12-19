import Link from "next/link";
import { ShieldCheck, ShoppingBasket, Sprout } from "lucide-react";

const workspaces = [
  {
    href: "/dashboard/user",
    title: "Buyer workspace",
    description: "Manage your harvest pre-orders and payment history.",
    icon: ShoppingBasket,
  },
  {
    href: "/dashboard/operator",
    title: "Farmer / operator workspace",
    description: "Manage farm batches and track customer reservations.",
    icon: Sprout,
  },
  {
    href: "/dashboard/admin",
    title: "Admin workspace",
    description: "Review platform activity and manage the marketplace.",
    icon: ShieldCheck,
  },
];

export default function DashboardHomePage() {
  return (
    <div className="container-shell py-10 sm:py-14">
      <p className="eyebrow">KrishiHaat workspace</p>
      <h1 className="section-title mt-3">Choose a dashboard</h1>
      <p className="mt-4 max-w-2xl leading-7 text-[#68766d]">
        Select a workspace to continue. These dashboards are UI previews; sign-in and role permissions are not connected yet.
      </p>

      <div className="mt-8 grid gap-5 xl:grid-cols-3">
        {workspaces.map(({ href, title, description, icon: Icon }) => (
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

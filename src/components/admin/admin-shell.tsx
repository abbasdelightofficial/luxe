import Link from "next/link";
import {
  ArrowLeft,
  BarChart3,
  Boxes,
  Globe,
  LayoutDashboard,
  MessageSquareQuote,
  Package,
  ShoppingCart,
  Store,
  Tag,
  Truck,
  Users,
} from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { logoutAction } from "@/actions/store";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/shipping", label: "Shipping Zones", icon: Truck },
  { href: "/admin/currencies", label: "Currencies", icon: Globe },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquareQuote },
  { href: "/admin/coupons", label: "Promo Codes", icon: Tag },
  { href: "/admin/reports", label: "Reports & Audit", icon: BarChart3 },
];

export async function AdminShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();

  return (
    <div className="flex min-h-dvh bg-[#F6F2EC] text-[#181615]">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#2D2723] bg-[#181615] text-[#EAE1D5] lg:flex">
        <div className="border-b border-[#2D2723] px-6 py-5">
          <Link href="/admin" className="block leading-none">
            <span className="font-serif text-xl tracking-[0.14em] text-[#FAF8F5]">
              LUXE TRESSES
            </span>
            <span className="mt-1 block text-[10px] uppercase tracking-[0.26em] text-[#C9AE86]">
              Operations Suite
            </span>
          </Link>
        </div>

        <div className="border-b border-[#2D2723] px-4 py-3">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 rounded-md border border-[#8A6B44] bg-[#241E1A] px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[#E6D5B8] transition hover:bg-[#8A6B44] hover:text-white"
          >
            <Store className="h-3.5 w-3.5" />
            View Storefront
          </Link>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Admin navigation">
          {ADMIN_NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 rounded-md px-3 py-2.5 text-xs font-medium tracking-wide text-[#D5CBC0] transition hover:bg-[#2A231F] hover:text-white"
            >
              <Icon className="h-4 w-4 text-[#C9AE86]" strokeWidth={1.7} />
              {label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-[#2D2723] p-4 text-xs">
          <p className="font-medium text-[#FAF8F5]">{admin.fullName}</p>
          <p className="text-[11px] text-[#9E9387]">{admin.email}</p>
          <div className="mt-3 flex items-center justify-between gap-3">
            <Link href="/" className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#C9AE86] hover:underline">
              <ArrowLeft className="h-3 w-3" /> Back to Store
            </Link>
            <form action={logoutAction}>
              <button type="submit" className="text-[11px] text-[#B8AEA2] hover:text-white">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top nav */}
        <div className="flex items-center gap-2 overflow-x-auto border-b border-[#E2D9CD] bg-[#181615] px-4 py-3 text-xs text-[#EAE1D5] lg:hidden">
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-1 rounded border border-[#8A6B44] bg-[#241E1A] px-3 py-1 font-semibold text-[#E6D5B8]"
          >
            <ArrowLeft className="h-3 w-3" /> Store
          </Link>
          {ADMIN_NAV.slice(0, 6).map(({ href, label }) => (
            <Link key={href} href={href} className="shrink-0 rounded border border-[#3E352E] px-3 py-1">
              {label}
            </Link>
          ))}
        </div>

        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2D9CD] bg-white px-6 py-5 lg:px-8">
          <div>
            <h1 className="font-serif text-3xl font-normal text-[#181615]">{title}</h1>
            {subtitle && <p className="mt-0.5 text-xs text-[#5F564D]">{subtitle}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {actions}
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 border border-[#8A6B44] bg-[#FAF8F5] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#181615] transition hover:bg-[#181615] hover:text-[#FAF8F5]"
            >
              <Store className="h-3.5 w-3.5 text-[#8A6B44]" />
              Storefront
            </Link>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}


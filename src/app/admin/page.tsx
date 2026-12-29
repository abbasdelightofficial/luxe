import Link from "next/link";
import { AlertTriangle, Download, Plus } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { AdminCharts } from "@/components/admin/admin-charts";
import { StatusBadge } from "@/components/ui/badges";
import { prisma } from "@/lib/prisma";
import { formatMinor } from "@/lib/currency";
import { formatShortDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [orders, lowStockVariants, pendingReviews, customerCount, currencies] = await Promise.all([
    prisma.order.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.productVariant.findMany({
      where: { isActive: true, stockQty: { lte: 3 } },
      include: { product: { select: { name: true } } },
      orderBy: { stockQty: "asc" },
      take: 6,
    }),
    prisma.review.count({ where: { status: "PENDING" } }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.currencyRate.findMany(),
  ]);

  const digitMap = new Map(currencies.map((c) => [c.code, c.minorUnitDigits]));
  const paidOrders = orders.filter((o) => o.paymentStatus === "PAID");
  const grossRevenueUsdMinor = paidOrders.reduce((sum, o) => sum + o.baseTotalMinor, 0);
  const aovUsdMinor = paidOrders.length > 0 ? Math.round(grossRevenueUsdMinor / paidOrders.length) : 0;
  const pendingFulfilment = orders.filter((o) =>
    ["PAID", "PROCESSING", "QUALITY_CHECK"].includes(o.fulfillmentStatus)
  ).length;

  const revByCurrMap = new Map<string, number>();
  for (const o of paidOrders) {
    revByCurrMap.set(o.currencyCode, (revByCurrMap.get(o.currencyCode) ?? 0) + o.baseTotalMinor / 100);
  }
  const revenueByCurrency = Array.from(revByCurrMap.entries()).map(([currency, revenueUsd]) => ({
    currency,
    revenueUsd: Math.round(revenueUsd),
  }));

  const statusMap = new Map<string, number>();
  for (const o of orders) {
    const label = o.fulfillmentStatus.replace(/_/g, " ");
    statusMap.set(label, (statusMap.get(label) ?? 0) + 1);
  }
  const ordersByStatus = Array.from(statusMap.entries()).map(([status, count]) => ({ status, count }));

  return (
    <AdminShell
      title="Executive Overview"
      subtitle="Live international sales, inventory alerts, and order fulfilment pipeline"
      actions={
        <>
          <a
            href="/api/reports/export"
            className="inline-flex items-center gap-1.5 border border-[#D8CEC0] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#181615] hover:border-[#181615]"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </a>
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-1.5 bg-[#181615] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#FAF8F5] hover:bg-[#2E2723]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Wig
          </Link>
        </>
      }
    >
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {[
          { label: "Gross Revenue (USD eq.)", value: formatMinor(grossRevenueUsdMinor, { code: "USD", minorUnitDigits: 2 }) },
          { label: "Paid Orders", value: String(paidOrders.length) },
          { label: "Avg Order Value", value: formatMinor(aovUsdMinor, { code: "USD", minorUnitDigits: 2 }) },
          { label: "Pending Fulfilment", value: String(pendingFulfilment) },
          { label: "Clients / Pending Reviews", value: `${customerCount} / ${pendingReviews}` },
        ].map((kpi) => (
          <div key={kpi.label} className="border border-[#E2D9CD] bg-white p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D6951]">{kpi.label}</p>
            <p className="mt-2 font-serif text-3xl tabular-nums text-[#181615]">{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="mt-6">
        <AdminCharts revenueByCurrency={revenueByCurrency} ordersByStatus={ordersByStatus} />
      </div>

      {/* Bottom grid: Recent Orders + Low Stock */}
      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="border border-[#E2D9CD] bg-white p-6 xl:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl">Recent Orders</h2>
            <Link href="/admin/orders" className="text-xs font-semibold uppercase tracking-wider text-[#8A6B44] underline">
              Manage All
            </Link>
          </div>
          <div className="table-wrapper mt-4">
            <table className="w-full min-w-[600px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2D9CD] text-[#7D6951] uppercase tracking-wider">
                  <th className="py-2.5 pr-3">Order</th>
                  <th className="py-2.5 pr-3">Client</th>
                  <th className="py-2.5 pr-3">Date</th>
                  <th className="py-2.5 pr-3">Charged</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE1D5]">
                {orders.slice(0, 6).map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 pr-3 font-medium tabular-nums">{o.orderNumber}</td>
                    <td className="py-3 pr-3">{o.customerName}</td>
                    <td className="py-3 pr-3 text-[#5F564D]">{formatShortDate(o.createdAt)}</td>
                    <td className="py-3 pr-3 font-medium tabular-nums">
                      {formatMinor(o.chargedTotalMinor, { code: o.currencyCode, minorUnitDigits: digitMap.get(o.currencyCode) ?? 2 })}
                    </td>
                    <td className="py-3 pr-3"><StatusBadge status={o.fulfillmentStatus} /></td>
                    <td className="py-3 text-right">
                      <Link href={`/admin/orders/${o.id}`} className="font-semibold text-[#8A6B44] hover:underline">
                        Open
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="border border-[#E2D9CD] bg-white p-6 xl:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-serif text-2xl">
              <AlertTriangle className="h-4 w-4 text-[#8C5A1E]" />
              Low Stock SKUs
            </h2>
            <Link href="/admin/inventory" className="text-xs font-semibold text-[#8A6B44] underline">
              Restock
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-[#EAE1D5] text-xs">
            {lowStockVariants.map((v) => (
              <li key={v.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-[#181615]">{v.product.name}</p>
                  <p className="text-[#5F564D]">{v.sku} · {v.lengthInches}&quot; {v.capSize}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-semibold tabular-nums ${
                    v.stockQty === 0 ? "bg-[#F6E8E7] text-[#7D2B27]" : "bg-[#F4EEE1] text-[#7A511D]"
                  }`}
                >
                  {v.stockQty} left
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AdminShell>
  );
}


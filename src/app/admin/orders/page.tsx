import Link from "next/link";
import { AlertTriangle, Download } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { StatusBadge } from "@/components/ui/badges";
import { prisma } from "@/lib/prisma";
import { formatMinor } from "@/lib/currency";
import { formatShortDate } from "@/lib/utils";
import type { FulfillmentStatus } from "@prisma/client";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const where = status && status !== "ALL" ? { fulfillmentStatus: status as FulfillmentStatus } : {};

  const [orders, currencies] = await Promise.all([
    prisma.order.findMany({ where, orderBy: { createdAt: "desc" }, include: { items: true } }),
    prisma.currencyRate.findMany(),
  ]);
  const digitMap = new Map(currencies.map((c) => [c.code, c.minorUnitDigits]));

  return (
    <AdminShell
      title="Order Management"
      subtitle="Inspect risk flags, advance fulfilment milestones, dispatch tracking, and issue refunds"
      actions={
        <a
          href="/api/reports/export"
          className="inline-flex items-center gap-1.5 border border-[#D8CEC0] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#181615]"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </a>
      }
    >
      <div className="mb-5 flex flex-wrap gap-2">
        {["ALL", "PAID", "PROCESSING", "QUALITY_CHECK", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"].map((st) => (
          <Link
            key={st}
            href={st === "ALL" ? "/admin/orders" : `/admin/orders?status=${st}`}
            className={`rounded-full border px-3.5 py-1 text-[11px] font-medium uppercase tracking-wider ${
              (status ?? "ALL") === st
                ? "border-[#181615] bg-[#181615] text-white"
                : "border-[#D8CEC0] bg-white text-[#4C443C] hover:border-[#181615]"
            }`}
          >
            {st.replace(/_/g, " ")}
          </Link>
        ))}
      </div>

      <div className="table-wrapper border border-[#E2D9CD] bg-white">
        <table className="w-full min-w-[780px] text-left text-xs">
          <thead>
            <tr className="border-b border-[#E2D9CD] bg-[#F3EDE4]/70 uppercase tracking-wider text-[#7D6951]">
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Units</th>
              <th className="px-4 py-3">Charged Total</th>
              <th className="px-4 py-3">Duties</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Manage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE1D5]">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-[#FAF8F5]">
                <td className="px-4 py-3 font-medium tabular-nums">
                  {o.orderNumber}
                  {o.riskFlag && (
                    <span className="ml-1.5 inline-flex items-center gap-0.5 rounded bg-[#F6E8E7] px-1.5 py-0.5 text-[10px] text-[#7D2B27]">
                      <AlertTriangle className="h-3 w-3" /> {o.riskFlag}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-[#181615]">{o.customerName}</p>
                  <p className="text-[#5F564D]">{o.email}</p>
                </td>
                <td className="px-4 py-3 text-[#5F564D]">{formatShortDate(o.createdAt)}</td>
                <td className="px-4 py-3 tabular-nums">{o.items.reduce((s, i) => s + i.quantity, 0)}</td>
                <td className="px-4 py-3 font-semibold tabular-nums">
                  {formatMinor(o.chargedTotalMinor, { code: o.currencyCode, minorUnitDigits: digitMap.get(o.currencyCode) ?? 2 })}
                </td>
                <td className="px-4 py-3">{o.dutyMode}</td>
                <td className="px-4 py-3"><StatusBadge status={o.fulfillmentStatus} /></td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/orders/${o.id}`}
                    className="inline-block border border-[#181615] px-3 py-1 font-semibold uppercase tracking-wider text-[#181615] hover:bg-[#181615] hover:text-white"
                  >
                    Open
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}


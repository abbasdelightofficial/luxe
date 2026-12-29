import { Download } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { prisma } from "@/lib/prisma";
import { formatMinor } from "@/lib/currency";
import { formatShortDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const [orders, logs] = await Promise.all([
    prisma.order.findMany({ where: { paymentStatus: "PAID" }, include: { items: true } }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 25, include: { actor: { select: { fullName: true } } } }),
  ]);

  const totalUsd = orders.reduce((s, o) => s + o.baseTotalMinor, 0);
  const shippingUsd = orders.reduce((s, o) => s + o.baseShippingMinor, 0);
  const discountsUsd = orders.reduce((s, o) => s + o.baseDiscountMinor, 0);

  const byProduct = new Map<string, { qty: number; revUsd: number }>();
  for (const o of orders) {
    for (const i of o.items) {
      const curr = byProduct.get(i.productName) ?? { qty: 0, revUsd: 0 };
      curr.qty += i.quantity;
      curr.revUsd += i.lineTotalBaseMinor;
      byProduct.set(i.productName, curr);
    }
  }
  const topProducts = Array.from(byProduct.entries()).sort((a, b) => b[1].revUsd - a[1].revUsd);

  return (
    <AdminShell
      title="Sales Reports & Audit Log"
      subtitle="Canonical USD financial breakdown, top-performing wigs, and admin mutation audit trail"
      actions={
        <a href="/api/reports/export" className="inline-flex items-center gap-1.5 bg-[#181615] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white">
          <Download className="h-3.5 w-3.5" />
          Download Full CSV
        </a>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="border border-[#E2D9CD] bg-white p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7D6951]">Gross Paid Revenue</p>
          <p className="mt-2 font-serif text-3xl tabular-nums">{formatMinor(totalUsd, { code: "USD", minorUnitDigits: 2 })}</p>
        </div>
        <div className="border border-[#E2D9CD] bg-white p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7D6951]">Courier Revenue Collected</p>
          <p className="mt-2 font-serif text-3xl tabular-nums">{formatMinor(shippingUsd, { code: "USD", minorUnitDigits: 2 })}</p>
        </div>
        <div className="border border-[#E2D9CD] bg-white p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7D6951]">Discounts Redeemed</p>
          <p className="mt-2 font-serif text-3xl tabular-nums">{formatMinor(discountsUsd, { code: "USD", minorUnitDigits: 2 })}</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="border border-[#E2D9CD] bg-white p-6">
          <h2 className="font-serif text-2xl">Top-Selling Units</h2>
          <ul className="mt-4 divide-y divide-[#EAE1D5] text-xs">
            {topProducts.map(([name, stats]) => (
              <li key={name} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-[#181615]">{name}</p>
                  <p className="text-[#5F564D]">{stats.qty} unit(s) sold</p>
                </div>
                <span className="font-semibold tabular-nums">{formatMinor(stats.revUsd, { code: "USD", minorUnitDigits: 2 })}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="border border-[#E2D9CD] bg-white p-6">
          <h2 className="font-serif text-2xl">Recent Audit Trail</h2>
          <ul className="mt-4 divide-y divide-[#EAE1D5] text-xs">
            {logs.map((log) => (
              <li key={log.id} className="py-2.5">
                <p className="font-medium text-[#181615]">{log.summary}</p>
                <p className="text-[#7D6951]">
                  {log.action} · {log.actor?.fullName ?? "System"} · {formatShortDate(log.createdAt)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AdminShell>
  );
}


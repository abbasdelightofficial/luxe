import Link from "next/link";
import { AdminShell } from "@/components/admin/admin-shell";
import { prisma } from "@/lib/prisma";
import { formatMinor } from "@/lib/currency";
import { formatShortDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const customers = await prisma.user.findMany({
    where: { role: "CUSTOMER" },
    orderBy: { createdAt: "desc" },
    include: {
      orders: {
        where: { paymentStatus: "PAID" },
        select: { baseTotalMinor: true, currencyCode: true, createdAt: true },
      },
    },
  });

  return (
    <AdminShell
      title="Customer Directory"
      subtitle="Registered international clients, order frequency, and lifetime spend (USD eq.)"
    >
      <div className="table-wrapper border border-[#E2D9CD] bg-white">
        <table className="w-full min-w-[700px] text-left text-xs">
          <thead>
            <tr className="border-b border-[#E2D9CD] bg-[#F3EDE4]/70 uppercase tracking-wider text-[#7D6951]">
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3">Paid Orders</th>
              <th className="px-4 py-3">Currencies</th>
              <th className="px-4 py-3 text-right">Lifetime Spend</th>
              <th className="px-4 py-3 text-right">Profile</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE1D5]">
            {customers.map((c) => {
              const ltv = c.orders.reduce((s, o) => s + o.baseTotalMinor, 0);
              const currs = Array.from(new Set(c.orders.map((o) => o.currencyCode))).join(", ") || "—";
              return (
                <tr key={c.id} className="hover:bg-[#FAF8F5]">
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#181615]">{c.fullName}</p>
                    <p className="text-[#5F564D]">{c.email}</p>
                  </td>
                  <td className="px-4 py-3 text-[#5F564D]">{c.phone ?? "—"}</td>
                  <td className="px-4 py-3 text-[#5F564D]">{formatShortDate(c.createdAt)}</td>
                  <td className="px-4 py-3 tabular-nums">{c.orders.length}</td>
                  <td className="px-4 py-3">{currs}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {formatMinor(ltv, { code: "USD", minorUnitDigits: 2 })}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/admin/customers/${c.id}`} className="font-semibold text-[#8A6B44] hover:underline">
                      View
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}


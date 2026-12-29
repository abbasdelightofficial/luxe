import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { CustomerNotesForm } from "@/components/admin/customer-notes-form";
import { StatusBadge } from "@/components/ui/badges";
import { prisma } from "@/lib/prisma";
import { formatMinor } from "@/lib/currency";
import { formatShortDate } from "@/lib/utils";
import { getCountryName } from "@/lib/shipping";

export const dynamic = "force-dynamic";

export default async function AdminCustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [customer, currencies] = await Promise.all([
    prisma.user.findUnique({
      where: { id },
      include: {
        addresses: { orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] },
        orders: { orderBy: { createdAt: "desc" }, include: { items: true } },
        reviews: { include: { product: { select: { name: true } } }, orderBy: { createdAt: "desc" } },
      },
    }),
    prisma.currencyRate.findMany(),
  ]);

  if (!customer || customer.role !== "CUSTOMER") notFound();

  const digitMap = new Map(currencies.map((c) => [c.code, c.minorUnitDigits]));
  const paidOrders = customer.orders.filter((o) => o.paymentStatus === "PAID");
  const ltvBaseMinor = paidOrders.reduce((s, o) => s + o.baseTotalMinor, 0);

  return (
    <AdminShell
      title={customer.fullName}
      subtitle={`${customer.email} · Client since ${formatShortDate(customer.createdAt)}`}
      actions={<Link href="/admin/customers" className="text-xs underline">← All Customers</Link>}
    >
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="border border-[#E2D9CD] bg-white p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7D6951]">Lifetime Spend (USD eq.)</p>
          <p className="mt-2 font-serif text-3xl tabular-nums">
            {formatMinor(ltvBaseMinor, { code: "USD", minorUnitDigits: 2 })}
          </p>
        </div>
        <div className="border border-[#E2D9CD] bg-white p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7D6951]">Paid Orders</p>
          <p className="mt-2 font-serif text-3xl tabular-nums">{paidOrders.length}</p>
        </div>
        <div className="border border-[#E2D9CD] bg-white p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7D6951]">Reviews Submitted</p>
          <p className="mt-2 font-serif text-3xl tabular-nums">{customer.reviews.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          <div className="border border-[#E2D9CD] bg-white p-6">
            <h2 className="font-serif text-2xl">Order History</h2>
            {customer.orders.length === 0 ? (
              <p className="mt-3 text-sm text-[#5F564D]">No orders placed yet.</p>
            ) : (
              <div className="table-wrapper mt-4">
                <table className="w-full min-w-[560px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E2D9CD] uppercase tracking-wider text-[#7D6951]">
                      <th className="py-2.5 pr-3">Order</th>
                      <th className="py-2.5 pr-3">Date</th>
                      <th className="py-2.5 pr-3">Charged</th>
                      <th className="py-2.5 pr-3">Status</th>
                      <th className="py-2.5 text-right">Open</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAE1D5]">
                    {customer.orders.map((o) => (
                      <tr key={o.id}>
                        <td className="py-3 pr-3 font-medium tabular-nums">{o.orderNumber}</td>
                        <td className="py-3 pr-3 text-[#5F564D]">{formatShortDate(o.createdAt)}</td>
                        <td className="py-3 pr-3 font-semibold tabular-nums">
                          {formatMinor(o.chargedTotalMinor, { code: o.currencyCode, minorUnitDigits: digitMap.get(o.currencyCode) ?? 2 })}
                        </td>
                        <td className="py-3 pr-3"><StatusBadge status={o.fulfillmentStatus} /></td>
                        <td className="py-3 text-right">
                          <Link href={`/admin/orders/${o.id}`} className="font-semibold text-[#8A6B44] hover:underline">
                            Manage
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="border border-[#E2D9CD] bg-white p-6">
            <h2 className="font-serif text-2xl">Saved International Addresses</h2>
            {customer.addresses.length === 0 ? (
              <p className="mt-3 text-sm text-[#5F564D]">No saved addresses on file.</p>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {customer.addresses.map((addr) => (
                  <div key={addr.id} className="border border-[#EAE1D5] bg-[#FAF8F5] p-4 text-xs text-[#4C443C]">
                    <p className="font-semibold text-[#181615]">{addr.label}</p>
                    <p className="mt-1">{addr.fullName} · {addr.phone}</p>
                    <p>{addr.line1}{addr.line2 ? `, ${addr.line2}` : ""}</p>
                    <p>{addr.city}{addr.state ? `, ${addr.state}` : ""} {addr.postalCode}</p>
                    <p className="font-medium text-[#181615]">{getCountryName(addr.countryCode)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="xl:col-span-4">
          <CustomerNotesForm userId={customer.id} initialNotes={customer.notes ?? ""} />
        </div>
      </div>
    </AdminShell>
  );
}


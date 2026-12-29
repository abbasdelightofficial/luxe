import { AdminShell } from "@/components/admin/admin-shell";
import { CurrencyRateEditor } from "@/components/admin/currency-editor";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminCurrenciesPage() {
  const currencies = await prisma.currencyRate.findMany({
    orderBy: [{ isBase: "desc" }, { code: "asc" }],
  });

  return (
    <AdminShell
      title="Multi-Currency Pricing"
      subtitle="Manage live FX multipliers relative to USD base pricing. Existing orders lock their rate permanently."
    >
      <div className="table-wrapper border border-[#E2D9CD] bg-white">
        <table className="w-full min-w-[660px] text-left text-xs">
          <thead>
            <tr className="border-b border-[#E2D9CD] bg-[#F3EDE4]/70 uppercase tracking-wider text-[#7D6951]">
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Currency</th>
              <th className="px-4 py-3">Rate per 1 USD</th>
              <th className="px-4 py-3">Decimals</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE1D5]">
            {currencies.map((c) => (
              <CurrencyRateEditor key={c.code} currency={c} />
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}


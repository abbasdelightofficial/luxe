import { AdminShell } from "@/components/admin/admin-shell";
import { prisma } from "@/lib/prisma";
import { createCouponAction, toggleCouponAction } from "@/actions/admin";

export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <AdminShell
      title="Promo Codes & Discounts"
      subtitle="Create percentage or fixed USD-equivalent promotions with minimum spend rules"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="table-wrapper border border-[#E2D9CD] bg-white lg:col-span-7">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2D9CD] bg-[#F3EDE4]/70 uppercase tracking-wider text-[#7D6951]">
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Offer</th>
                <th className="px-4 py-3">Uses</th>
                <th className="px-4 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE1D5]">
              {coupons.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 font-semibold">{c.code}</td>
                  <td className="px-4 py-3">
                    {c.type === "PERCENTAGE" ? `${c.value}% off` : `$${(c.value / 100).toFixed(0)} off`}
                    <p className="text-[11px] text-[#5F564D]">Min ${(c.minOrderMinor / 100).toFixed(0)} USD</p>
                  </td>
                  <td className="px-4 py-3 tabular-nums">{c.usesCount}{c.maxUses ? ` / ${c.maxUses}` : ""}</td>
                  <td className="px-4 py-3 text-right">
                    <form action={async () => { "use server"; await toggleCouponAction(c.id, !c.isActive); }}>
                      <button type="submit" className={`border px-3 py-1 text-[10px] font-semibold uppercase ${c.isActive ? "border-[#2F5D46] text-[#2F5D46]" : "border-[#D8CEC0] text-[#7D7267]"}`}>
                        {c.isActive ? "Active (Pause)" : "Paused (Enable)"}
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form
          action={async (fd) => {
            "use server";
            await createCouponAction({
              code: String(fd.get("code") || ""),
              description: String(fd.get("description") || ""),
              type: String(fd.get("type")) === "FIXED_BASE" ? "FIXED_BASE" : "PERCENTAGE",
              value:
                String(fd.get("type")) === "FIXED_BASE"
                  ? Number(fd.get("value")) * 100
                  : Number(fd.get("value")),
              minOrderMinor: Number(fd.get("minUsd") || 0) * 100,
              maxUses: fd.get("maxUses") ? Number(fd.get("maxUses")) : null,
            });
          }}
          className="space-y-3 border border-[#E2D9CD] bg-white p-6 lg:col-span-5"
        >
          <h2 className="font-serif text-2xl">New Promo Code</h2>
          <input name="code" required placeholder="e.g. HOLIDAY15" className="w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm uppercase" />
          <input name="description" required placeholder="15% off seasonal edit" className="w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <select name="type" className="border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm">
              <option value="PERCENTAGE">Percentage (%)</option>
              <option value="FIXED_BASE">Fixed USD ($)</option>
            </select>
            <input name="value" type="number" required min={1} placeholder="15" className="border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input name="minUsd" type="number" min={0} placeholder="Min USD (e.g. 200)" className="border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm" />
            <input name="maxUses" type="number" min={1} placeholder="Max uses (optional)" className="border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm" />
          </div>
          <button type="submit" className="w-full bg-[#181615] py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white">
            Create Code
          </button>
        </form>
      </div>
    </AdminShell>
  );
}


import { AdminShell } from "@/components/admin/admin-shell";
import { ShippingRateRowEditor } from "@/components/admin/shipping-editor";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminShippingPage() {
  const zones = await prisma.shippingZone.findMany({
    orderBy: { name: "asc" },
    include: { rates: { orderBy: { basePriceMinor: "asc" } } },
  });

  return (
    <AdminShell
      title="International Shipping Zones"
      subtitle="Configure DDP/DDU customs labels, courier rates, and free-shipping thresholds"
    >
      <div className="space-y-6">
        {zones.map((z) => (
          <section key={z.id} className="border border-[#E2D9CD] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
              <div>
                <h2 className="font-serif text-2xl text-[#181615]">{z.name}</h2>
                <p className="text-xs text-[#5F564D]">Countries: {z.countryCodes.join(", ")}</p>
              </div>
              {z.isDefault && (
                <span className="rounded-full bg-[#F3EDE4] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#7D6951]">
                  Default Fallback
                </span>
              )}
            </div>
            <div className="space-y-3">
              {z.rates.map((r) => (
                <ShippingRateRowEditor key={r.id} rate={r} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </AdminShell>
  );
}


import Link from "next/link";
import { Trash2 } from "lucide-react";
import { StorefrontShell } from "@/components/storefront-shell";
import { AddressForm } from "@/components/address-form";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteAddressAction } from "@/actions/store";
import { getCountryName } from "@/lib/shipping";

export const dynamic = "force-dynamic";

export default async function AccountAddressesPage() {
  const user = await requireUser();
  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <Link href="/account" className="text-xs uppercase tracking-wider text-[#7D6951] hover:text-[#181615]">
          ← Back to Account
        </Link>
        <h1 className="mt-2 font-serif text-4xl font-light text-[#181615]">Saved Addresses</h1>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            {addresses.length === 0 ? (
              <p className="border border-[#E2D9CD] bg-white p-6 text-sm text-[#5F564D]">
                No saved addresses yet. Add one for faster international checkout.
              </p>
            ) : (
              addresses.map((addr) => (
                <div key={addr.id} className="flex items-start justify-between border border-[#E2D9CD] bg-white p-5">
                  <div className="text-sm text-[#4C443C]">
                    <p className="font-semibold text-[#181615]">
                      {addr.label}{" "}
                      {addr.isDefault && <span className="ml-2 text-[10px] uppercase tracking-wider text-[#8A6B44]">Default</span>}
                    </p>
                    <p className="mt-1">{addr.fullName} · {addr.phone}</p>
                    <p>{addr.line1}{addr.line2 ? `, ${addr.line2}` : ""}</p>
                    <p>{addr.city}{addr.state ? `, ${addr.state}` : ""} {addr.postalCode}</p>
                    <p className="font-medium text-[#181615]">{getCountryName(addr.countryCode)}</p>
                  </div>
                  <form action={async () => { "use server"; await deleteAddressAction(addr.id); }}>
                    <button type="submit" aria-label="Delete address" className="p-1.5 text-[#7D7267] hover:text-[#8E2F2C]">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </form>
                </div>
              ))
            )}
          </div>
          <div className="lg:col-span-6">
            <AddressForm />
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}


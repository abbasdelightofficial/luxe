import Link from "next/link";
import { redirect } from "next/navigation";
import { StorefrontShell } from "@/components/storefront-shell";
import { CheckoutClient } from "@/components/checkout-client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isLiveStripeConfigured } from "@/lib/payments";
import { getActiveCart, getSelectedCurrency } from "@/lib/store-data";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/checkout");
  }

  const [{ items }, currency] = await Promise.all([
    getActiveCart(),
    getSelectedCurrency(),
  ]);

  if (items.length === 0) {
    return (
      <StorefrontShell>
        <div className="mx-auto max-w-xl px-4 py-24 text-center">
          <h1 className="font-serif text-4xl font-light">Your bag is empty</h1>
          <p className="mt-2 text-sm text-[#5F564D]">Add a wig or bundle before proceeding to checkout.</p>
          <Link
            href="/shop"
            className="mt-6 inline-block bg-[#181615] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF8F5]"
          >
            Browse Collection
          </Link>
        </div>
      </StorefrontShell>
    );
  }

  const defaultAddr = user
    ? await prisma.address.findFirst({
        where: { userId: user.id },
        orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
      })
    : null;

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6B44]">
          Encrypted International Checkout
        </p>
        <h1 className="mt-2 mb-8 font-serif text-4xl font-light text-[#181615] sm:text-5xl">
          Complete Your Order
        </h1>
        <CheckoutClient
          items={items}
          currency={currency}
          defaultEmail={user?.email ?? ""}
          defaultName={defaultAddr?.fullName ?? user?.fullName ?? ""}
          defaultPhone={defaultAddr?.phone ?? user?.phone ?? ""}
          defaultAddress={
            defaultAddr
              ? {
                  line1: defaultAddr.line1,
                  line2: defaultAddr.line2 ?? "",
                  city: defaultAddr.city,
                  state: defaultAddr.state ?? "",
                  postalCode: defaultAddr.postalCode,
                  countryCode: defaultAddr.countryCode,
                }
              : null
          }
          isLiveStripe={isLiveStripeConfigured()}
        />
      </div>
    </StorefrontShell>
  );
}


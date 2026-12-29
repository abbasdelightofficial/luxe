import Link from "next/link";
import { Heart } from "lucide-react";
import { StorefrontShell } from "@/components/storefront-shell";
import { ProductCard } from "@/components/product-card";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { mapProductToCard, productCardInclude } from "@/lib/queries";
import { getSelectedCurrency } from "@/lib/store-data";

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const [user, currency] = await Promise.all([getCurrentUser(), getSelectedCurrency()]);

  if (!user) {
    return (
      <StorefrontShell>
        <div className="mx-auto max-w-xl px-4 py-24 text-center">
          <Heart className="mx-auto h-10 w-10 text-[#B89B72]" strokeWidth={1.3} />
          <h1 className="mt-4 font-serif text-4xl font-light">Your Saved Wishlist</h1>
          <p className="mt-2 text-sm text-[#5F564D]">
            Sign in to save your favourite HD lace frontals, textures, and custom colour units
            across devices.
          </p>
          <Link
            href="/login?next=/wishlist"
            className="luxe-btn-sheen mt-7 inline-block bg-[#181615] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF8F5]"
          >
            Sign In to View Wishlist
          </Link>
        </div>
      </StorefrontShell>
    );
  }

  const saved = await prisma.wishlistItem.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { product: { include: productCardInclude } },
  });

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6B44]">
          Curated by {user.fullName}
        </p>
        <h1 className="mt-2 font-serif text-4xl font-light text-[#181615] sm:text-5xl">
          Saved Wishlist ({saved.length})
        </h1>

        {saved.length === 0 ? (
          <div className="mt-10 border border-[#E2D9CD] bg-white px-6 py-16 text-center">
            <p className="font-serif text-2xl">No saved pieces yet</p>
            <p className="mt-2 text-sm text-[#5F564D]">
              Tap the heart icon on any wig or bundle to save it for later comparison.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-block bg-[#181615] px-7 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF8F5]"
            >
              Explore Collection
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {saved.map((row) => (
              <ProductCard
                key={row.id}
                product={mapProductToCard(row.product)}
                currency={currency}
                initialWishlisted
              />
            ))}
          </div>
        )}
      </div>
    </StorefrontShell>
  );
}


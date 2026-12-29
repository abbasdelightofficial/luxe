import Link from "next/link";
import { ArrowRight, CheckCircle2, Globe, PackageCheck, ShieldCheck, Sparkles, Star, Truck } from "lucide-react";
import { StorefrontShell } from "@/components/storefront-shell";
import { ProductCard } from "@/components/product-card";
import { EditorialMarquee, Reveal } from "@/components/editorial-motion";
import { prisma } from "@/lib/prisma";
import { mapProductToCard, productCardInclude } from "@/lib/queries";
import { getSelectedCurrency, getWishlistProductIds } from "@/lib/store-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [currency, wishlistIds, categories, featuredRaw, bestsellersRaw, reviews] =
    await Promise.all([
      getSelectedCurrency(),
      getWishlistProductIds(),
      prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.product.findMany({
        where: { status: "ACTIVE", isFeatured: true },
        include: productCardInclude,
        take: 4,
      }),
      prisma.product.findMany({
        where: { status: "ACTIVE", isBestseller: true },
        include: productCardInclude,
        take: 4,
      }),
      prisma.review.findMany({
        where: { status: "APPROVED" },
        orderBy: { createdAt: "desc" },
        take: 3,
        include: {
          user: { select: { fullName: true } },
          product: { select: { name: true, slug: true } },
        },
      }),
    ]);

  const wishlistSet = new Set(wishlistIds);
  const featured = featuredRaw.map(mapProductToCard);
  const bestsellers = bestsellersRaw.map(mapProductToCard);

  return (
    <StorefrontShell>
      {/* Editorial Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#F7F3EC] via-[#F2EBE0] to-[#E9DFD1]">
        {/* Subtle warm ambient light accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#D9C2A0]/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 -left-16 h-72 w-72 rounded-full bg-[#E5D2B5]/35 blur-3xl"
        />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-12 lg:gap-14 lg:px-8 lg:py-20">
          <div className="order-2 lg:order-1 lg:col-span-6">
            <div className="luxe-hero-rise inline-flex items-center gap-2.5 rounded-full border border-[#D4C6B3] bg-[#FAF8F5]/80 px-4 py-1.5 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#8A6B44]" aria-hidden="true" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#7D6240]">
                Autumn / Winter Atelier Collection
              </span>
            </div>

            <h1 className="luxe-hero-rise-delay-1 mt-6 font-serif text-5xl font-light leading-[1.03] text-[#181615] sm:text-6xl lg:text-[4.6rem]">
              Hair crafted to <em className="italic font-normal text-[#6F5534]">disappear</em>{" "}
              seamlessly.
            </h1>

            <p className="luxe-hero-rise-delay-2 mt-6 max-w-xl text-base leading-relaxed text-[#4C443C]">
              Single-donor raw and virgin human hair wigs finished with ultra-thin 0.03mm Swiss HD
              lace. Compare full specs online, pay in your local currency, and track DHL Express
              dispatch worldwide—no DM guesswork required.
            </p>

            <div className="luxe-hero-rise-delay-2 mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/shop"
                className="luxe-btn-sheen group inline-flex items-center gap-2.5 bg-[#181615] px-8 py-4 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF8F5] shadow-md transition hover:bg-[#2C2520]"
              >
                Shop Collection
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link
                href="/shop/ready-to-ship"
                className="inline-flex items-center justify-center border border-[#181615]/70 bg-[#FAF8F5]/65 px-7 py-4 text-xs font-medium uppercase tracking-[0.18em] text-[#181615] backdrop-blur-sm transition hover:border-[#181615] hover:bg-white"
              >
                Ready to Ship
              </Link>
            </div>

            <dl className="luxe-hero-rise-delay-2 mt-12 grid grid-cols-3 gap-6 border-t border-[#D3C7B6] pt-6">
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7D6951]">
                  Lace Film
                </dt>
                <dd className="mt-1 font-serif text-2xl text-[#181615]">0.03mm HD</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7D6951]">
                  Currencies
                </dt>
                <dd className="mt-1 font-serif text-2xl text-[#181615]">6 Local</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7D6951]">
                  Dispatch
                </dt>
                <dd className="mt-1 font-serif text-2xl text-[#181615]">24h Ready</dd>
              </div>
            </dl>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-6">
            <div className="relative mx-auto max-w-md lg:max-w-[31rem]">
              {/* Subtle offset architectural frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-4 -right-4 h-full w-full border border-[#B89B72]/45"
              />
              <div className="relative aspect-[3/4] overflow-hidden border border-[#D4C6B3] bg-[#EAE1D5] shadow-2xl">
                <img
                  src="/images/wig-deep-curl.jpg"
                  alt="Amara Raw Deep Curl HD Lace Frontal wig worn in warm studio daylight"
                  fetchPriority="high"
                  width={900}
                  height={1200}
                  className="luxe-hero-media h-full w-full object-cover"
                />
                <div className="luxe-glass-card absolute right-4 bottom-4 left-4 flex items-center justify-between px-5 py-3.5 shadow-lg">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8A6B44]">
                      Signature Unit · Ready to Ship
                    </p>
                    <p className="font-serif text-xl leading-tight text-[#181615]">
                      Amara Raw Deep Curl
                    </p>
                  </div>
                  <Link
                    href="/products/amara-raw-deep-curl"
                    className="luxe-link-line text-[11px] font-semibold uppercase tracking-[0.16em] text-[#181615]"
                  >
                    Explore
                  </Link>
                </div>
              </div>

              {/* Floating client satisfaction pill */}
              <div className="luxe-float luxe-glass-card absolute top-6 -left-4 hidden items-center gap-2.5 rounded-full px-4 py-2 shadow-lg sm:flex">
                <div className="flex items-center text-[#8A6B44]">
                  <Star className="h-3.5 w-3.5 fill-current" />
                </div>
                <p className="text-[11px] font-medium text-[#181615]">
                  <strong className="tabular-nums">4.9</strong> · Verified Worldwide Clients
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Accessible Pauseable Announcement Ribbon */}
      <EditorialMarquee />

      {/* Value Pillars */}
      <section className="border-b border-[#E2D9CD] bg-[#FAF8F5]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {[
            { icon: Sparkles, title: "Single-Donor Raw Hair", body: "Cuticle-aligned bundles that stay soft, tangle-free, and reusable for years." },
            { icon: ShieldCheck, title: "Full Spec Transparency", body: "Compare lace size, density, origin, and cap fit side-by-side before purchasing." },
            { icon: Globe, title: "Local Currency Checkout", body: "Shop transparently in USD, GBP, EUR, CAD, AUD, or NGN with locked FX rates." },
            { icon: Truck, title: "DDP & DDU Clarity", body: "Upfront customs terms and tracked DHL Express delivery to 20+ countries." },
          ].map(({ icon: Icon, title, body }, i) => (
            <Reveal key={title} delayMs={i * 70} className="flex gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#DFD3C2] bg-[#F3EDE4] text-[#8A6B44]">
                <Icon className="h-4 w-4" strokeWidth={1.75} />
              </div>
              <div>
                <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#181615]">
                  {title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5F564D]">{body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Shop by Category */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#8A6B44]">
              Curated Houses
            </p>
            <h2 className="mt-2 font-serif text-4xl font-light text-[#181615] sm:text-5xl">
              Shop by Construction
            </h2>
          </div>
          <Link
            href="/shop"
            className="luxe-link-line text-xs font-semibold uppercase tracking-[0.16em] text-[#181615]"
          >
            View All Units
          </Link>
        </Reveal>

        <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-5">
          {categories.map((cat, idx) => (
            <Reveal key={cat.id} delayMs={idx * 65}>
              <Link
                href={`/shop/${cat.slug}`}
                className="group flex h-full flex-col overflow-hidden border border-[#E2D9CD] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#B89B72] hover:shadow-lg"
              >
                <div className="aspect-[3/4] w-full overflow-hidden bg-[#EDE6DC]">
                  <img
                    src={cat.imageUrl}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.06]"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-serif text-xl leading-snug text-[#181615] transition-colors group-hover:text-[#8A6B44]">
                    {cat.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#5F564D]">
                    {cat.description}
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Featured Collection */}
      <section className="border-y border-[#E2D9CD] bg-[#F3EDE4]/55">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#8A6B44]">
                Atelier Edit
              </p>
              <h2 className="mt-2 font-serif text-4xl font-light text-[#181615] sm:text-5xl">
                Signature Units
              </h2>
            </div>
            <Link
              href="/compare"
              className="luxe-link-line text-xs font-semibold uppercase tracking-[0.16em] text-[#181615]"
            >
              Compare Specifications
            </Link>
          </Reveal>
          <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product, idx) => (
              <Reveal key={product.id} delayMs={idx * 75}>
                <ProductCard
                  product={product}
                  currency={currency}
                  initialWishlisted={wishlistSet.has(product.id)}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Seamless 3-Step Client Experience (Replacing Manual DM Ordering) */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#8A6B44]">
            Effortless Online Ordering
          </p>
          <h2 className="mt-2 font-serif text-4xl font-light text-[#181615] sm:text-5xl">
            From Discovery to Doorstep—Zero Back-and-Forth
          </h2>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              step: "01",
              icon: CheckCircle2,
              title: "Choose Your Exact Specs",
              body: "Select length, texture, colour, density, and cap size with live stock status, lead times, and instant price updates.",
            },
            {
              step: "02",
              icon: Globe,
              title: "Checkout in Your Currency",
              body: "Sign in or create an account to checkout securely with upfront DDP/DDU customs labels and automatic courier rates.",
            },
            {
              step: "03",
              icon: PackageCheck,
              title: "Track Every Milestone",
              body: "Receive automated confirmation, atelier quality-check updates, and live DHL tracking from London, New York, or Lagos.",
            },
          ].map(({ step, icon: Icon, title, body }, idx) => (
            <Reveal
              key={step}
              delayMs={idx * 90}
              className="group relative border border-[#E2D9CD] bg-white p-8 transition-all duration-300 hover:border-[#B89B72] hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="font-serif text-4xl font-light text-[#B89B72]">{step}</span>
                <Icon className="h-5 w-5 text-[#8A6B44] transition-transform duration-300 group-hover:scale-110" strokeWidth={1.6} />
              </div>
              <h3 className="mt-6 font-serif text-2xl text-[#181615]">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#5F564D]">{body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Craftsmanship Editorial Split */}
      <section className="border-y border-[#E2D9CD] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
              <div className="relative aspect-[3/4] overflow-hidden border border-[#E2D9CD] bg-[#EAE1D5] shadow-md">
                <img
                  src="/images/lace-detail.jpg"
                  alt="Ultra-thin 0.03mm HD transparent lace mesh detail"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            </Reveal>
            <Reveal delayMs={110} className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#8A6B44]">
                Atelier Craftsmanship
              </p>
              <h2 className="mt-3 font-serif text-4xl font-light leading-tight text-[#181615] sm:text-5xl">
                Every technical detail documented before you commit.
              </h2>
              <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[#4C443C]">
                Every LUXE TRESSES listing documents exact lace dimensions, knot treatment, cap
                circumference sizing, donor hair grade, and ready-to-ship versus made-to-order
                lead times—so every client buys with confidence.
              </p>
              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {[
                  { label: "Lace Types", val: "5×5 Closure · 13×4 & 13×6 HD Frontal" },
                  { label: "Density Options", val: "150% Natural · 180% Full · 200% Couture" },
                  { label: "Cap Sizing", val: "Small (21.5\") · Medium (22.5\") · Large (23.5\")" },
                  { label: "Returns Guarantee", val: "14-day unworn exchange, intact lace seal" },
                ].map((row) => (
                  <div key={row.label} className="border-t border-[#D8CEC0] pt-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7D6951]">
                      {row.label}
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#181615]">{row.val}</p>
                  </div>
                ))}
              </div>
              <div className="mt-9 flex flex-wrap gap-4">
                <Link
                  href="/guides/sizing-and-care"
                  className="luxe-btn-sheen inline-flex items-center gap-2 bg-[#181615] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF8F5] transition hover:bg-[#2E2723]"
                >
                  Open Fit &amp; Length Guide
                </Link>
                <Link
                  href="/policies/shipping"
                  className="inline-flex items-center justify-center border border-[#D8CEC0] bg-[#FAF8F5] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#181615] transition hover:border-[#181615]"
                >
                  Shipping &amp; Duties
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Bestsellers */}
      {bestsellers.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#8A6B44]">
              Most Requested
            </p>
            <h2 className="mt-2 font-serif text-4xl font-light text-[#181615] sm:text-5xl">
              Client Bestsellers
            </h2>
          </Reveal>
          <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {bestsellers.map((product, idx) => (
              <Reveal key={product.id} delayMs={idx * 75}>
                <ProductCard
                  product={product}
                  currency={currency}
                  initialWishlisted={wishlistSet.has(product.id)}
                />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Verified Client Reviews */}
      {reviews.length > 0 && (
        <section className="border-t border-[#E2D9CD] bg-[#F3EDE4]/75">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <Reveal className="text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#8A6B44]">
                Verified International Clients
              </p>
              <h2 className="mt-2 font-serif text-4xl font-light text-[#181615] sm:text-5xl">
                Worn Around the World
              </h2>
            </Reveal>
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {reviews.map((rev, idx) => (
                <Reveal key={rev.id} delayMs={idx * 85}>
                  <figure className="flex h-full flex-col border border-[#E2D9CD] bg-white p-7 transition duration-300 hover:border-[#B89B72] hover:shadow-md">
                    <div className="flex items-center gap-0.5 text-[#8A6B44]" aria-label={`${rev.rating} out of 5 stars`}>
                      {Array.from({ length: rev.rating }).map((_, starIdx) => (
                        <Star key={starIdx} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                    <blockquote className="mt-4 flex-1">
                      <p className="font-serif text-2xl leading-snug text-[#181615]">
                        &ldquo;{rev.title}&rdquo;
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[#4C443C]">{rev.comment}</p>
                    </blockquote>
                    <figcaption className="mt-6 border-t border-[#EAE1D5] pt-3.5 text-xs text-[#5F564D]">
                      <span className="font-semibold text-[#181615]">{rev.user.fullName}</span> ·{" "}
                      <Link href={`/products/${rev.product.slug}`} className="hover:underline">
                        {rev.product.name}
                      </Link>
                      {rev.isVerifiedPurchase && (
                        <span className="ml-2 font-medium text-[#2F5D46]">Verified</span>
                      )}
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </StorefrontShell>
  );
}

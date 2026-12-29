import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { CURRENCY_COOKIE_NAME, DEFAULT_CURRENCY, type CurrencyConfig } from "./currency";
import { getCurrentUser, GUEST_CART_COOKIE_NAME } from "./auth";

export async function getActiveCurrencies(): Promise<CurrencyConfig[]> {
  const rows = await prisma.currencyRate.findMany({
    where: { isActive: true },
    orderBy: [{ isBase: "desc" }, { code: "asc" }],
  });
  if (rows.length === 0) return [DEFAULT_CURRENCY];
  return rows.map((r) => ({
    code: r.code,
    name: r.name,
    symbol: r.symbol,
    rateFromBase: r.rateFromBase,
    minorUnitDigits: r.minorUnitDigits,
    isBase: r.isBase,
  }));
}

export async function getSelectedCurrency(): Promise<CurrencyConfig> {
  const [cookieStore, currencies] = await Promise.all([cookies(), getActiveCurrencies()]);
  const requested = cookieStore.get(CURRENCY_COOKIE_NAME)?.value?.toUpperCase();
  if (requested) {
    const match = currencies.find((c) => c.code === requested);
    if (match) return match;
  }
  return currencies.find((c) => c.isBase) ?? currencies[0] ?? DEFAULT_CURRENCY;
}

export interface HydratedCartItem {
  id: string;
  variantId: string;
  quantity: number;
  productId: string;
  productName: string;
  productSlug: string;
  imageUrl: string;
  sku: string;
  lengthInches: number;
  texture: string;
  colour: string;
  colourHex: string;
  density: string;
  laceType: string;
  capSize: string;
  priceMinor: number;
  stockQty: number;
  weightGrams: number;
  fulfillmentType: "READY_TO_SHIP" | "MADE_TO_ORDER";
  processingDays: number;
}

export async function getActiveCart(): Promise<{ cartId: string | null; items: HydratedCartItem[] }> {
  const user = await getCurrentUser();
  const cookieStore = await cookies();
  const guestId = cookieStore.get(GUEST_CART_COOKIE_NAME)?.value;

  if (!user && !guestId) return { cartId: null, items: [] };

  const cart = await prisma.cart.findFirst({
    where: user ? { userId: user.id } : { guestId },
    include: {
      items: {
        orderBy: { createdAt: "asc" },
        include: {
          variant: {
            include: {
              product: {
                include: {
                  images: { orderBy: { sortOrder: "asc" }, take: 1 },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!cart) return { cartId: null, items: [] };

  return {
    cartId: cart.id,
    items: cart.items.map((ci) => ({
      id: ci.id,
      variantId: ci.variantId,
      quantity: ci.quantity,
      productId: ci.variant.product.id,
      productName: ci.variant.product.name,
      productSlug: ci.variant.product.slug,
      imageUrl: ci.variant.product.images[0]?.url ?? "/images/wig-deep-curl.jpg",
      sku: ci.variant.sku,
      lengthInches: ci.variant.lengthInches,
      texture: ci.variant.texture,
      colour: ci.variant.colour,
      colourHex: ci.variant.colourHex,
      density: ci.variant.density,
      laceType: ci.variant.laceType,
      capSize: ci.variant.capSize,
      priceMinor: ci.variant.priceMinor,
      stockQty: ci.variant.stockQty,
      weightGrams: ci.variant.weightGrams,
      fulfillmentType: ci.variant.fulfillmentType,
      processingDays: ci.variant.processingDays,
    })),
  };
}

export async function getWishlistProductIds(): Promise<string[]> {
  const user = await getCurrentUser();
  if (!user) return [];
  const rows = await prisma.wishlistItem.findMany({
    where: { userId: user.id },
    select: { productId: true },
  });
  return rows.map((r) => r.productId);
}

export async function getShippingRatesForCountry(countryCode: string) {
  const code = countryCode.toUpperCase();
  const zones = await prisma.shippingZone.findMany({
    where: { isActive: true },
    include: { rates: { where: { isActive: true }, orderBy: { basePriceMinor: "asc" } } },
  });
  const matched =
    zones.find((z) => z.countryCodes.includes(code)) ??
    zones.find((z) => z.isDefault) ??
    zones[0] ??
    null;
  return { zone: matched, rates: matched?.rates ?? [] };
}


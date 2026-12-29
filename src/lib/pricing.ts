import { convertBaseMinorToCurrency, type CurrencyConfig } from "./currency";
import { calculateShippingBaseMinor, type ShippingRateRecord } from "./shipping";

export interface CouponInput {
  code: string;
  type: "PERCENTAGE" | "FIXED_BASE";
  value: number;
  minOrderMinor: number;
  maxUses: number | null;
  usesCount: number;
  isActive: boolean;
  expiresAt: Date | null;
}

export function calculateDiscountBaseMinor(
  subtotalBaseMinor: number,
  coupon: CouponInput | null,
  now: Date = new Date()
): { discountBaseMinor: number; error: string | null } {
  if (!coupon) return { discountBaseMinor: 0, error: null };
  if (!coupon.isActive) return { discountBaseMinor: 0, error: "This promo code is no longer active." };
  if (coupon.expiresAt && coupon.expiresAt < now) {
    return { discountBaseMinor: 0, error: "This promo code has expired." };
  }
  if (coupon.maxUses !== null && coupon.usesCount >= coupon.maxUses) {
    return { discountBaseMinor: 0, error: "This promo code has reached its redemption limit." };
  }
  if (subtotalBaseMinor < coupon.minOrderMinor) {
    return {
      discountBaseMinor: 0,
      error: `Minimum order of $${(coupon.minOrderMinor / 100).toFixed(0)} USD required for ${coupon.code}.`,
    };
  }

  let discount = 0;
  if (coupon.type === "PERCENTAGE") {
    discount = Math.round((subtotalBaseMinor * Math.min(100, Math.max(0, coupon.value))) / 100);
  } else {
    discount = Math.max(0, coupon.value);
  }

  return { discountBaseMinor: Math.min(discount, subtotalBaseMinor), error: null };
}

export interface OrderPricingLine {
  quantity: number;
  unitPriceBaseMinor: number;
  weightGrams: number;
}

export interface ComputedOrderTotals {
  baseSubtotalMinor: number;
  baseDiscountMinor: number;
  baseShippingMinor: number;
  baseTaxMinor: number;
  baseTotalMinor: number;
  chargedSubtotalMinor: number;
  chargedDiscountMinor: number;
  chargedShippingMinor: number;
  chargedTaxMinor: number;
  chargedTotalMinor: number;
  totalWeightGrams: number;
  couponError: string | null;
}

export function computeOrderTotals(params: {
  lines: OrderPricingLine[];
  coupon: CouponInput | null;
  shippingRate: ShippingRateRecord | null;
  currency: CurrencyConfig;
}): ComputedOrderTotals {
  const baseSubtotalMinor = params.lines.reduce(
    (sum, line) => sum + line.unitPriceBaseMinor * line.quantity,
    0
  );
  const totalWeightGrams = params.lines.reduce(
    (sum, line) => sum + line.weightGrams * line.quantity,
    0
  );

  const { discountBaseMinor, error: couponError } = calculateDiscountBaseMinor(
    baseSubtotalMinor,
    params.coupon
  );
  const discountedSubtotal = Math.max(0, baseSubtotalMinor - discountBaseMinor);

  const baseShippingMinor = params.shippingRate
    ? calculateShippingBaseMinor(params.shippingRate, discountedSubtotal, totalWeightGrams)
    : 0;

  // For DDP rates, duties/tax handling is bundled transparently inside the courier charge.
  const baseTaxMinor = 0;
  const baseTotalMinor = discountedSubtotal + baseShippingMinor + baseTaxMinor;

  const chargedSubtotalMinor = convertBaseMinorToCurrency(baseSubtotalMinor, params.currency);
  const chargedDiscountMinor = convertBaseMinorToCurrency(discountBaseMinor, params.currency);
  const chargedShippingMinor = convertBaseMinorToCurrency(baseShippingMinor, params.currency);
  const chargedTaxMinor = convertBaseMinorToCurrency(baseTaxMinor, params.currency);
  const chargedTotalMinor = Math.max(
    0,
    chargedSubtotalMinor - chargedDiscountMinor + chargedShippingMinor + chargedTaxMinor
  );

  return {
    baseSubtotalMinor,
    baseDiscountMinor: discountBaseMinor,
    baseShippingMinor,
    baseTaxMinor,
    baseTotalMinor,
    chargedSubtotalMinor,
    chargedDiscountMinor,
    chargedShippingMinor,
    chargedTaxMinor,
    chargedTotalMinor,
    totalWeightGrams,
    couponError,
  };
}


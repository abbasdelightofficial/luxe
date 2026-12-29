import { describe, expect, it } from "vitest";
import { convertBaseMinorToCurrency, formatMinor } from "../currency";
import { calculateDiscountBaseMinor, computeOrderTotals } from "../pricing";
import { calculateShippingBaseMinor } from "../shipping";

const usd = { code: "USD", name: "US Dollar", symbol: "$", rateFromBase: 1, minorUnitDigits: 2, isBase: true };
const gbp = { code: "GBP", name: "British Pound", symbol: "£", rateFromBase: 0.79, minorUnitDigits: 2 };
const ngn = { code: "NGN", name: "Nigerian Naira", symbol: "₦", rateFromBase: 1580, minorUnitDigits: 0 };

describe("Multi-currency conversion", () => {
  it("converts USD cents to GBP pence accurately", () => {
    expect(convertBaseMinorToCurrency(48500, gbp)).toBe(38315);
    expect(formatMinor(38315, gbp)).toContain("383.15");
  });

  it("converts USD cents to zero-decimal NGN", () => {
    expect(convertBaseMinorToCurrency(10000, ngn)).toBe(158000);
    expect(formatMinor(158000, ngn)).toContain("158,000");
  });
});

describe("Shipping calculation", () => {
  const dhl = { basePriceMinor: 2000, perKgPriceMinor: 400, freeOverBaseMinor: 45000 };

  it("returns free shipping above threshold", () => {
    expect(calculateShippingBaseMinor(dhl, 48500, 400)).toBe(0);
  });

  it("calculates weight-adjusted courier charge below threshold", () => {
    expect(calculateShippingBaseMinor(dhl, 30000, 500)).toBe(2200);
  });
});

describe("Order pricing & coupon engine", () => {
  const promo10 = {
    code: "WELCOME10",
    type: "PERCENTAGE" as const,
    value: 10,
    minOrderMinor: 20000,
    maxUses: 100,
    usesCount: 1,
    isActive: true,
    expiresAt: null,
  };

  it("enforces minimum spend for promo codes", () => {
    const res = calculateDiscountBaseMinor(15000, promo10);
    expect(res.discountBaseMinor).toBe(0);
    expect(res.error).toContain("Minimum order");
  });

  it("computes consistent base and charged totals with DDP shipping", () => {
    const totals = computeOrderTotals({
      lines: [{ quantity: 1, unitPriceBaseMinor: 40000, weightGrams: 500 }],
      coupon: promo10,
      shippingRate: {
        id: "r1",
        label: "Express",
        carrier: "DHL",
        dutyMode: "DDP",
        basePriceMinor: 2000,
        perKgPriceMinor: 400,
        freeOverBaseMinor: 45000,
        minBusinessDays: 2,
        maxBusinessDays: 4,
        signatureRequired: true,
      },
      currency: usd,
    });
    expect(totals.baseSubtotalMinor).toBe(40000);
    expect(totals.baseDiscountMinor).toBe(4000);
    expect(totals.baseShippingMinor).toBe(2200); // discounted $360 < $450 threshold
    expect(totals.baseTotalMinor).toBe(38200);
    expect(totals.chargedTotalMinor).toBe(38200);
  });
});


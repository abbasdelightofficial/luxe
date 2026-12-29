export const SUPPORTED_COUNTRIES: Array<{ code: string; name: string }> = [
  { code: "US", name: "United States" },
  { code: "GB", name: "United Kingdom" },
  { code: "CA", name: "Canada" },
  { code: "NG", name: "Nigeria" },
  { code: "GH", name: "Ghana" },
  { code: "AU", name: "Australia" },
  { code: "FR", name: "France" },
  { code: "DE", name: "Germany" },
  { code: "NL", name: "Netherlands" },
  { code: "IT", name: "Italy" },
  { code: "ES", name: "Spain" },
  { code: "IE", name: "Ireland" },
  { code: "BE", name: "Belgium" },
  { code: "SE", name: "Sweden" },
  { code: "ZA", name: "South Africa" },
  { code: "AE", name: "United Arab Emirates" },
  { code: "SG", name: "Singapore" },
  { code: "NZ", name: "New Zealand" },
  { code: "JP", name: "Japan" },
  { code: "BR", name: "Brazil" },
];

export function getCountryName(code: string): string {
  return SUPPORTED_COUNTRIES.find((c) => c.code === code.toUpperCase())?.name ?? code;
}

export interface ShippingRateRecord {
  id: string;
  label: string;
  carrier: string;
  dutyMode: "DDP" | "DDU";
  basePriceMinor: number;
  perKgPriceMinor: number;
  freeOverBaseMinor: number | null;
  minBusinessDays: number;
  maxBusinessDays: number;
  signatureRequired: boolean;
}

export function calculateShippingBaseMinor(
  rate: Pick<ShippingRateRecord, "basePriceMinor" | "perKgPriceMinor" | "freeOverBaseMinor">,
  subtotalAfterDiscountBaseMinor: number,
  totalWeightGrams: number
): number {
  if (
    rate.freeOverBaseMinor !== null &&
    subtotalAfterDiscountBaseMinor >= rate.freeOverBaseMinor
  ) {
    return 0;
  }
  const kg = Math.max(0.2, totalWeightGrams / 1000);
  return rate.basePriceMinor + Math.round(rate.perKgPriceMinor * kg);
}

export function formatDeliveryWindow(minDays: number, maxDays: number): string {
  return `${minDays}–${maxDays} business days`;
}

export function dutyLabel(mode: "DDP" | "DDU"): string {
  return mode === "DDP"
    ? "DDP · Duties & taxes included"
    : "DDU · Import duties payable on delivery";
}


export interface CurrencyConfig {
  code: string;
  name: string;
  symbol: string;
  rateFromBase: number;
  minorUnitDigits: number;
  isBase?: boolean;
}

export const DEFAULT_CURRENCY: CurrencyConfig = {
  code: "USD",
  name: "US Dollar",
  symbol: "$",
  rateFromBase: 1,
  minorUnitDigits: 2,
  isBase: true,
};

export const CURRENCY_COOKIE_NAME = "luxe_currency";

/**
 * Converts a canonical base-currency minor amount (USD cents) to target currency minor units.
 * Example: 48500 ($485.00) -> GBP (rate 0.79, 2 digits) => 38315 (£383.15)
 * Example: 48500 ($485.00) -> NGN (rate 1580, 0 digits) => 766300 (₦766,300)
 */
export function convertBaseMinorToCurrency(
  baseMinor: number,
  currency: Pick<CurrencyConfig, "rateFromBase" | "minorUnitDigits">
): number {
  const baseMajor = baseMinor / 100;
  const targetMajor = baseMajor * currency.rateFromBase;
  const factor = Math.pow(10, currency.minorUnitDigits);
  return Math.round(targetMajor * factor);
}

/**
 * Formats an amount already expressed in its own minor units.
 */
export function formatMinor(
  amountMinor: number,
  currency: Pick<CurrencyConfig, "code" | "minorUnitDigits">
): string {
  const factor = Math.pow(10, currency.minorUnitDigits);
  const major = amountMinor / factor;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.code,
      minimumFractionDigits: currency.minorUnitDigits,
      maximumFractionDigits: currency.minorUnitDigits,
    }).format(major);
  } catch {
    return `${currency.code} ${major.toFixed(currency.minorUnitDigits)}`;
  }
}

/**
 * Converts from base USD minor units and formats in the chosen currency.
 */
export function formatBasePrice(
  baseMinor: number,
  currency: CurrencyConfig
): string {
  return formatMinor(convertBaseMinorToCurrency(baseMinor, currency), currency);
}


import { NextRequest, NextResponse } from "next/server";
import { getActiveCart, getSelectedCurrency, getShippingRatesForCountry } from "@/lib/store-data";
import { calculateShippingBaseMinor, dutyLabel, formatDeliveryWindow } from "@/lib/shipping";
import { convertBaseMinorToCurrency, formatMinor } from "@/lib/currency";

export async function GET(req: NextRequest) {
  const country = (req.nextUrl.searchParams.get("country") || "US").toUpperCase();
  const [{ zone, rates }, { items }, currency] = await Promise.all([
    getShippingRatesForCountry(country),
    getActiveCart(),
    getSelectedCurrency(),
  ]);

  const subtotalBase = items.reduce((sum, i) => sum + i.priceMinor * i.quantity, 0);
  const weightGrams = items.reduce((sum, i) => sum + i.weightGrams * i.quantity, 0);

  return NextResponse.json({
    zoneName: zone?.name ?? "International",
    rates: rates.map((r) => {
      const priceBaseMinor = calculateShippingBaseMinor(r, subtotalBase, weightGrams);
      const priceChargedMinor = convertBaseMinorToCurrency(priceBaseMinor, currency);
      return {
        id: r.id,
        label: r.label,
        carrier: r.carrier,
        dutyMode: r.dutyMode,
        dutyText: dutyLabel(r.dutyMode),
        deliveryWindow: formatDeliveryWindow(r.minBusinessDays, r.maxBusinessDays),
        signatureRequired: r.signatureRequired,
        freeOverBaseMinor: r.freeOverBaseMinor,
        priceBaseMinor,
        priceChargedMinor,
        priceFormatted: priceBaseMinor === 0 ? "Complimentary" : formatMinor(priceChargedMinor, currency),
      };
    }),
  });
}


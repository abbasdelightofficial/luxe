"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { Globe, Lock, ShieldCheck, Tag, Truck } from "lucide-react";
import type { CurrencyConfig } from "@/lib/currency";
import { convertBaseMinorToCurrency, formatMinor } from "@/lib/currency";
import { SUPPORTED_COUNTRIES } from "@/lib/shipping";
import type { HydratedCartItem } from "@/lib/store-data";
import { previewCouponAction } from "@/actions/store";
import { placeOrderAction } from "@/actions/checkout";

interface ShippingOption {
  id: string;
  label: string;
  carrier: string;
  dutyMode: "DDP" | "DDU";
  dutyText: string;
  deliveryWindow: string;
  signatureRequired: boolean;
  priceBaseMinor: number;
  priceChargedMinor: number;
  priceFormatted: string;
}

interface AppliedCoupon {
  code: string;
  description: string;
  type: "PERCENTAGE" | "FIXED_BASE";
  value: number;
  minOrderMinor: number;
}

export function CheckoutClient({
  items,
  currency,
  defaultEmail,
  defaultName,
  defaultPhone,
  defaultAddress,
  isLiveStripe,
}: {
  items: HydratedCartItem[];
  currency: CurrencyConfig;
  defaultEmail: string;
  defaultName: string;
  defaultPhone: string;
  defaultAddress: {
    line1: string;
    line2: string;
    city: string;
    state: string;
    postalCode: string;
    countryCode: string;
  } | null;
  isLiveStripe: boolean;
}) {
  const [email, setEmail] = useState(defaultEmail);
  const [fullName, setFullName] = useState(defaultName);
  const [phone, setPhone] = useState(defaultPhone);
  const [line1, setLine1] = useState(defaultAddress?.line1 ?? "");
  const [line2, setLine2] = useState(defaultAddress?.line2 ?? "");
  const [city, setCity] = useState(defaultAddress?.city ?? "");
  const [stateProvince, setStateProvince] = useState(defaultAddress?.state ?? "");
  const [postalCode, setPostalCode] = useState(defaultAddress?.postalCode ?? "");
  const [countryCode, setCountryCode] = useState(defaultAddress?.countryCode ?? "US");
  const [customerNote, setCustomerNote] = useState("");
  const [hygieneAccepted, setHygieneAccepted] = useState(false);

  const [zoneName, setZoneName] = useState("United States & Canada");
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([]);
  const [selectedRateId, setSelectedRateId] = useState("");
  const [loadingRates, setLoadingRates] = useState(true);

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    let active = true;
    setLoadingRates(true);
    fetch(`/api/shipping-rates?country=${encodeURIComponent(countryCode)}`)
      .then((r) => r.json())
      .then((data: { zoneName: string; rates: ShippingOption[] }) => {
        if (!active) return;
        setZoneName(data.zoneName);
        setShippingOptions(data.rates);
        setSelectedRateId((prev) =>
          data.rates.some((r) => r.id === prev) ? prev : data.rates[0]?.id ?? ""
        );
      })
      .finally(() => {
        if (active) setLoadingRates(false);
      });
    return () => {
      active = false;
    };
  }, [countryCode]);

  const subtotalBase = useMemo(
    () => items.reduce((sum, i) => sum + i.priceMinor * i.quantity, 0),
    [items]
  );

  const discountBase = useMemo(() => {
    if (!appliedCoupon) return 0;
    if (subtotalBase < appliedCoupon.minOrderMinor) return 0;
    return appliedCoupon.type === "PERCENTAGE"
      ? Math.round((subtotalBase * appliedCoupon.value) / 100)
      : Math.min(appliedCoupon.value, subtotalBase);
  }, [appliedCoupon, subtotalBase]);

  const selectedRate = shippingOptions.find((r) => r.id === selectedRateId) ?? null;
  const shippingBase = selectedRate?.priceBaseMinor ?? 0;

  const chargedSubtotal = convertBaseMinorToCurrency(subtotalBase, currency);
  const chargedDiscount = convertBaseMinorToCurrency(discountBase, currency);
  const chargedShipping = convertBaseMinorToCurrency(shippingBase, currency);
  const chargedTotal = Math.max(0, chargedSubtotal - chargedDiscount + chargedShipping);

  const handleApplyCoupon = () => {
    setCouponMsg(null);
    startTransition(async () => {
      const res = await previewCouponAction(couponInput);
      if (res.error || !res.coupon) {
        setAppliedCoupon(null);
        setCouponMsg(res.error ?? "Invalid promo code.");
        return;
      }
      if (subtotalBase < res.coupon.minOrderMinor) {
        setAppliedCoupon(null);
        setCouponMsg(
          `Minimum order of $${(res.coupon.minOrderMinor / 100).toFixed(0)} USD required.`
        );
        return;
      }
      setAppliedCoupon(res.coupon);
      setCouponMsg(`Applied ${res.coupon.code}: ${res.coupon.description}`);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await placeOrderAction({
        email,
        shippingAddress: {
          fullName,
          phone,
          line1,
          line2,
          city,
          state: stateProvince,
          postalCode,
          countryCode,
        },
        billingSameAsShipping: true,
        shippingRateId: selectedRateId,
        couponCode: appliedCoupon?.code ?? "",
        customerNote,
        hygienePolicyAccepted: hygieneAccepted,
      });

      if (res.error || !res.redirectUrl) {
        setError(res.error ?? "Unable to initialize checkout. Please try again.");
        return;
      }
      window.location.assign(res.redirectUrl);
    });
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      {/* Left: Contact, Shipping & Payment */}
      <div className="space-y-8 lg:col-span-7">
        {/* Step 1: Contact */}
        <section className="border border-[#E2D9CD] bg-white p-6 sm:p-8">
          <div className="flex items-center justify-between border-b border-[#EAE1D5] pb-4">
            <h2 className="font-serif text-2xl text-[#181615]">1. Contact Information</h2>
            <span className="text-xs font-medium text-[#2F5D46]">Account verified</span>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="chk-email" className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">
                Email Address (for confirmation &amp; tracking)
              </label>
              <input
                id="chk-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#8A6B44]"
              />
            </div>
            <div>
              <label htmlFor="chk-name" className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">
                Full Recipient Name
              </label>
              <input
                id="chk-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1.5 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#8A6B44]"
              />
            </div>
            <div>
              <label htmlFor="chk-phone" className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">
                Phone (with country code)
              </label>
              <input
                id="chk-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+44 7700 900123"
                className="mt-1.5 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#8A6B44]"
              />
            </div>
          </div>
        </section>

        {/* Step 2: International Shipping Address */}
        <section className="border border-[#E2D9CD] bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2 border-b border-[#EAE1D5] pb-4">
            <Globe className="h-4 w-4 text-[#8A6B44]" />
            <h2 className="font-serif text-2xl text-[#181615]">2. International Delivery Address</h2>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="chk-country" className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">
                Destination Country
              </label>
              <select
                id="chk-country"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="mt-1.5 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#8A6B44]"
              >
                {SUPPORTED_COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="chk-line1" className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">
                Street Address
              </label>
              <input
                id="chk-line1"
                type="text"
                required
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                className="mt-1.5 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#8A6B44]"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="chk-line2" className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">
                Apartment / Suite (Optional)
              </label>
              <input
                id="chk-line2"
                type="text"
                value={line2}
                onChange={(e) => setLine2(e.target.value)}
                className="mt-1.5 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#8A6B44]"
              />
            </div>
            <div>
              <label htmlFor="chk-city" className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">
                City
              </label>
              <input
                id="chk-city"
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1.5 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#8A6B44]"
              />
            </div>
            <div>
              <label htmlFor="chk-state" className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">
                State / County / Region
              </label>
              <input
                id="chk-state"
                type="text"
                value={stateProvince}
                onChange={(e) => setStateProvince(e.target.value)}
                className="mt-1.5 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#8A6B44]"
              />
            </div>
            <div>
              <label htmlFor="chk-postal" className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">
                Postal / ZIP Code
              </label>
              <input
                id="chk-postal"
                type="text"
                required
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="mt-1.5 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#8A6B44]"
              />
            </div>
            <div>
              <label htmlFor="chk-note" className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">
                Courier / Parting Note (Optional)
              </label>
              <input
                id="chk-note"
                type="text"
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                placeholder="Gate code or preferred part"
                className="mt-1.5 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#8A6B44]"
              />
            </div>
          </div>
        </section>

        {/* Step 3: Shipping Option & Duty Terms */}
        <section className="border border-[#E2D9CD] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE1D5] pb-4">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-[#8A6B44]" />
              <h2 className="font-serif text-2xl text-[#181615]">3. Shipping &amp; Duties</h2>
            </div>
            <span className="text-xs font-medium text-[#7D6951]">Zone: {zoneName}</span>
          </div>

          {loadingRates ? (
            <p className="mt-5 text-sm text-[#5F564D]">Calculating courier options...</p>
          ) : (
            <div className="mt-5 space-y-3">
              {shippingOptions.map((opt) => {
                const active = opt.id === selectedRateId;
                return (
                  <label
                    key={opt.id}
                    className={`flex cursor-pointer items-start justify-between gap-4 border p-4 transition ${
                      active
                        ? "border-[#181615] bg-[#FAF8F5]"
                        : "border-[#E2D9CD] hover:border-[#A88960]"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="shippingRate"
                        value={opt.id}
                        checked={active}
                        onChange={() => setSelectedRateId(opt.id)}
                        className="mt-1 accent-[#181615]"
                      />
                      <div>
                        <p className="text-sm font-semibold text-[#181615]">{opt.label}</p>
                        <p className="mt-0.5 text-xs text-[#5F564D]">
                          {opt.carrier} · {opt.deliveryWindow}
                          {opt.signatureRequired ? " · Signature required" : ""}
                        </p>
                        <span
                          className={`mt-1.5 inline-block rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                            opt.dutyMode === "DDP"
                              ? "bg-[#E4EFE8] text-[#1F4A35]"
                              : "bg-[#F4EEE1] text-[#7A511D]"
                          }`}
                        >
                          {opt.dutyText}
                        </span>
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-semibold tabular-nums text-[#181615]">
                      {opt.priceFormatted}
                    </span>
                  </label>
                );
              })}
            </div>
          )}
        </section>

        {/* Step 4: Policy Consent & Payment Info */}
        <section className="border border-[#E2D9CD] bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2 border-b border-[#EAE1D5] pb-4">
            <Lock className="h-4 w-4 text-[#8A6B44]" />
            <h2 className="font-serif text-2xl text-[#181615]">4. Secure Payment</h2>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-[#5F564D]">
            {isLiveStripe
              ? "You will be redirected to Stripe's encrypted hosted checkout to complete payment in your selected currency."
              : "Portfolio demo mode active (Stripe Test keys not configured). Clicking Place Order routes you through a signed local payment confirmation webhook so stock deduction, email dispatch, and order tracking all run end-to-end without touching card data."}
          </p>

          <label className="mt-5 flex cursor-pointer items-start gap-3 border border-[#E2D9CD] bg-[#FAF8F5] p-4 text-xs leading-relaxed text-[#4C443C]">
            <input
              type="checkbox"
              required
              checked={hygieneAccepted}
              onChange={(e) => setHygieneAccepted(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#181615]"
            />
            <span>
              I acknowledge the{" "}
              <Link href="/policies/returns" target="_blank" className="font-semibold underline">
                Hygiene &amp; Returns Policy
              </Link>
              : wigs must remain unworn, unwashed, and have intact uncut lace for 14-day exchange eligibility.
            </span>
          </label>

          {error && (
            <p role="alert" className="mt-4 border border-[#E4C6C4] bg-[#F6E8E7] px-4 py-3 text-xs text-[#7D2B27]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending || loadingRates || !selectedRateId}
            className="luxe-btn-sheen mt-6 flex w-full items-center justify-center gap-2 bg-[#181615] py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF8F5] transition hover:bg-[#2E2723] disabled:opacity-50"
          >
            <ShieldCheck className="h-4 w-4" />
            {isPending
              ? "Securing Order..."
              : `Place Order — ${formatMinor(chargedTotal, currency)}`}
          </button>
        </section>
      </div>

      {/* Right: Summary & Promo Code */}
      <aside className="lg:col-span-5">
        <div className="sticky top-24 border border-[#E2D9CD] bg-white p-6">
          <h2 className="font-serif text-2xl text-[#181615]">Order Summary</h2>
          <ul className="mt-5 max-h-80 space-y-4 overflow-y-auto border-b border-[#EAE1D5] pb-5">
            {items.map((item) => (
              <li key={item.id} className="flex gap-3">
                <img
                  src={item.imageUrl}
                  alt={item.productName}
                  className="h-18 w-14 shrink-0 object-cover bg-[#EDE6DC]"
                />
                <div className="flex-1 text-xs">
                  <p className="font-serif text-base leading-tight text-[#181615]">
                    {item.productName}
                  </p>
                  <p className="mt-0.5 text-[#5F564D]">
                    {item.lengthInches}&quot; · {item.density} · {item.capSize} × {item.quantity}
                  </p>
                </div>
                <span className="text-xs font-semibold tabular-nums text-[#181615]">
                  {formatMinor(convertBaseMinorToCurrency(item.priceMinor * item.quantity, currency), currency)}
                </span>
              </li>
            ))}
          </ul>

          {/* Promo Code */}
          <div className="mt-5 border-b border-[#EAE1D5] pb-5">
            <label htmlFor="chk-coupon" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#4C443C]">
              <Tag className="h-3.5 w-3.5 text-[#8A6B44]" />
              Promo Code
            </label>
            <div className="mt-2 flex gap-2">
              <input
                id="chk-coupon"
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="WELCOME10"
                className="flex-1 border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-xs uppercase outline-none focus:border-[#8A6B44]"
              />
              <button
                type="button"
                disabled={isPending || !couponInput.trim()}
                onClick={handleApplyCoupon}
                className="border border-[#181615] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#181615] hover:bg-[#181615] hover:text-white"
              >
                Apply
              </button>
            </div>
            {couponMsg && (
              <p className={`mt-2 text-xs ${appliedCoupon ? "text-[#264E3B]" : "text-[#8E2F2C]"}`}>
                {couponMsg}
              </p>
            )}
          </div>

          {/* Totals */}
          <dl className="mt-5 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-[#5F564D]">Subtotal</dt>
              <dd className="tabular-nums">{formatMinor(chargedSubtotal, currency)}</dd>
            </div>
            {chargedDiscount > 0 && (
              <div className="flex justify-between text-[#264E3B]">
                <dt>Discount ({appliedCoupon?.code})</dt>
                <dd className="tabular-nums">−{formatMinor(chargedDiscount, currency)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-[#5F564D]">Shipping ({selectedRate?.dutyMode ?? "—"})</dt>
              <dd className="tabular-nums">
                {loadingRates
                  ? "…"
                  : chargedShipping === 0
                    ? "Complimentary"
                    : formatMinor(chargedShipping, currency)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-[#E2D9CD] pt-4">
              <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-[#181615]">
                Total ({currency.code})
              </dt>
              <dd className="font-serif text-3xl tabular-nums text-[#181615]">
                {formatMinor(chargedTotal, currency)}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-[11px] text-[#7D6951]">
            Exchange rate locked at checkout ({currency.code} rate: {currency.rateFromBase} per USD).
          </p>
        </div>
      </aside>
    </form>
  );
}


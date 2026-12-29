"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, ShieldAlert } from "lucide-react";

export function CheckoutSuccessClient({
  orderNumber,
  simRef,
  initialPaid,
  totalFormatted,
  deliveryWindow,
  dutyMode,
}: {
  orderNumber: string;
  simRef: string | null;
  initialPaid: boolean;
  totalFormatted: string;
  deliveryWindow: string;
  dutyMode: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<"verifying" | "paid" | "error">(
    initialPaid ? "paid" : simRef ? "verifying" : "paid"
  );
  const [errMsg, setErrMsg] = useState<string | null>(null);

  useEffect(() => {
    if (initialPaid || !simRef) return;
    fetch("/api/checkout/simulate-confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber, simRef }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const data = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(data.error || "Unable to verify simulated payment.");
        }
        setStatus("paid");
        router.refresh();
      })
      .catch((err) => {
        setStatus("error");
        setErrMsg(err instanceof Error ? err.message : "Payment confirmation failed.");
      });
  }, [initialPaid, orderNumber, router, simRef]);

  if (status === "verifying") {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#8A6B44]" />
        <h1 className="mt-5 font-serif text-3xl font-light">Verifying Payment Signature…</h1>
        <p className="mt-2 text-sm text-[#5F564D]">
          Confirming webhook event, reserving inventory, and preparing your confirmation email.
        </p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-[#8E2F2C]" />
        <h1 className="mt-5 font-serif text-3xl font-light">Verification Needs Attention</h1>
        <p className="mt-2 text-sm text-[#5F564D]">{errMsg}</p>
        <Link href="/cart" className="mt-6 inline-block bg-[#181615] px-7 py-3 text-xs uppercase tracking-widest text-white">
          Return to Bag
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <div className="border border-[#E2D9CD] bg-white p-10 shadow-sm">
        <CheckCircle2 className="mx-auto h-12 w-12 text-[#2F5D46]" strokeWidth={1.5} />
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6B44]">
          Order Confirmed
        </p>
        <h1 className="mt-2 font-serif text-4xl font-light text-[#181615] sm:text-5xl">
          Thank you for your order.
        </h1>
        <p className="mt-3 text-sm text-[#4C443C]">
          Your order reference is{" "}
          <strong className="tabular-nums text-[#181615]">{orderNumber}</strong> for{" "}
          <strong className="tabular-nums text-[#181615]">{totalFormatted}</strong>.
        </p>

        <div className="mt-7 grid grid-cols-1 gap-4 border-y border-[#EAE1D5] py-5 text-xs sm:grid-cols-2">
          <div>
            <p className="uppercase tracking-wider text-[#7D6951]">Estimated Delivery</p>
            <p className="mt-1 font-medium text-[#181615]">{deliveryWindow}</p>
          </div>
          <div>
            <p className="uppercase tracking-wider text-[#7D6951]">Customs Term</p>
            <p className="mt-1 font-medium text-[#181615]">{dutyMode}</p>
          </div>
        </div>

        <p className="mt-5 text-xs text-[#5F564D]">
          Payment has been verified server-side, inventory reserved atomically, and a confirmation
          email has been dispatched.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href={`/track-order?order=${encodeURIComponent(orderNumber)}`}
            className="luxe-btn-sheen bg-[#181615] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF8F5]"
          >
            Track Order Status
          </Link>
          <Link
            href="/shop"
            className="border border-[#D8CEC0] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#181615] hover:border-[#181615]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}


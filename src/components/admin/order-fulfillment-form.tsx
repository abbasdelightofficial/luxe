"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateOrderFulfillmentAction } from "@/actions/admin";
import type { FulfillmentStatus } from "@prisma/client";

const STATUSES: FulfillmentStatus[] = [
  "PAID",
  "PROCESSING",
  "QUALITY_CHECK",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
];

export function OrderFulfillmentForm({
  orderId,
  initialStatus,
  initialCarrier,
  initialTrackingNumber,
  initialTrackingUrl,
  initialNote,
}: {
  orderId: string;
  initialStatus: FulfillmentStatus;
  initialCarrier: string;
  initialTrackingNumber: string;
  initialTrackingUrl: string;
  initialNote: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<FulfillmentStatus>(initialStatus);
  const [carrier, setCarrier] = useState(initialCarrier);
  const [trackingNumber, setTrackingNumber] = useState(initialTrackingNumber);
  const [trackingUrl, setTrackingUrl] = useState(initialTrackingUrl);
  const [internalNote, setInternalNote] = useState(initialNote);
  const [restock, setRestock] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    startTransition(async () => {
      const res = await updateOrderFulfillmentAction({
        orderId,
        fulfillmentStatus: status,
        carrier,
        trackingNumber,
        trackingUrl,
        internalNote,
        restockIfCancelled: restock,
      });
      if (res.error) setMsg(res.error);
      else {
        setMsg("Order updated & logged to timeline.");
        router.refresh();
      }
    });
  };

  return (
    <form onSubmit={handleSave} className="space-y-4 border border-[#E2D9CD] bg-white p-6">
      <h2 className="font-serif text-2xl text-[#181615]">Fulfilment Controls</h2>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">Status</label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as FulfillmentStatus)}
          className="mt-1 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">Carrier</label>
        <input
          value={carrier}
          onChange={(e) => setCarrier(e.target.value)}
          placeholder="DHL Express"
          className="mt-1 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">Tracking Number</label>
        <input
          value={trackingNumber}
          onChange={(e) => setTrackingNumber(e.target.value)}
          placeholder="DHL992014412GB"
          className="mt-1 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">Tracking URL</label>
        <input
          value={trackingUrl}
          onChange={(e) => setTrackingUrl(e.target.value)}
          placeholder="https://www.dhl.com/..."
          className="mt-1 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">Internal Note</label>
        <textarea
          rows={3}
          value={internalNote}
          onChange={(e) => setInternalNote(e.target.value)}
          className="mt-1 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm"
        />
      </div>
      {(status === "CANCELLED" || status === "REFUNDED") && (
        <label className="flex items-center gap-2 text-xs text-[#4C443C]">
          <input type="checkbox" checked={restock} onChange={(e) => setRestock(e.target.checked)} />
          Automatically restock ordered SKU quantities
        </label>
      )}
      {msg && <p className="text-xs font-medium text-[#264E3B]">{msg}</p>}
      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-[#181615] py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5]"
      >
        {isPending ? "Updating..." : "Save & Trigger Notification"}
      </button>
    </form>
  );
}


"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateVariantStockAction } from "@/actions/admin";

export function InlineStockEditor({
  variantId,
  initialStock,
  initialPriceMinor,
}: {
  variantId: string;
  initialStock: number;
  initialPriceMinor: number;
}) {
  const router = useRouter();
  const [stock, setStock] = useState(initialStock);
  const [priceUsd, setPriceUsd] = useState((initialPriceMinor / 100).toFixed(2));
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleSave = () => {
    setSaved(false);
    startTransition(async () => {
      await updateVariantStockAction(variantId, stock, Math.round(Number(priceUsd) * 100));
      setSaved(true);
      router.refresh();
    });
  };

  return (
    <div className="flex items-center gap-2">
      <input
        type="number"
        min={0}
        aria-label="Stock quantity"
        value={stock}
        onChange={(e) => setStock(Number(e.target.value))}
        className="w-16 border border-[#D8CEC0] bg-[#FAF8F5] px-2 py-1 text-xs tabular-nums"
      />
      <input
        type="number"
        step="0.01"
        min={1}
        aria-label="USD price"
        value={priceUsd}
        onChange={(e) => setPriceUsd(e.target.value)}
        className="w-24 border border-[#D8CEC0] bg-[#FAF8F5] px-2 py-1 text-xs tabular-nums"
      />
      <button
        type="button"
        disabled={isPending}
        onClick={handleSave}
        className="bg-[#181615] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white disabled:opacity-40"
      >
        {saved ? "Saved" : "Save"}
      </button>
    </div>
  );
}


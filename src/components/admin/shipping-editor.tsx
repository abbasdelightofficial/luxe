"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateShippingRateAction } from "@/actions/admin";

export function ShippingRateRowEditor({
  rate,
}: {
  rate: {
    id: string;
    label: string;
    carrier: string;
    dutyMode: "DDP" | "DDU";
    basePriceMinor: number;
    freeOverBaseMinor: number | null;
    minBusinessDays: number;
    maxBusinessDays: number;
    isActive: boolean;
  };
}) {
  const router = useRouter();
  const [priceUsd, setPriceUsd] = useState((rate.basePriceMinor / 100).toFixed(0));
  const [freeOver, setFreeOver] = useState(
    rate.freeOverBaseMinor !== null ? (rate.freeOverBaseMinor / 100).toFixed(0) : ""
  );
  const [dutyMode, setDutyMode] = useState<"DDP" | "DDU">(rate.dutyMode);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  const save = () => {
    setSaved(false);
    startTransition(async () => {
      await updateShippingRateAction({
        id: rate.id,
        basePriceMinor: Math.round(Number(priceUsd) * 100),
        freeOverBaseMinor: freeOver.trim() ? Math.round(Number(freeOver) * 100) : null,
        dutyMode,
        minBusinessDays: rate.minBusinessDays,
        maxBusinessDays: rate.maxBusinessDays,
        isActive: rate.isActive,
      });
      setSaved(true);
      router.refresh();
    });
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EAE1D5] pt-3 text-xs">
      <div className="min-w-48">
        <p className="font-semibold text-[#181615]">{rate.label}</p>
        <p className="text-[#5F564D]">{rate.carrier} · {rate.minBusinessDays}–{rate.maxBusinessDays} days</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-1">
          <span className="text-[#5F564D]">USD</span>
          <input type="number" value={priceUsd} onChange={(e) => setPriceUsd(e.target.value)} className="w-16 border border-[#D8CEC0] bg-[#FAF8F5] px-2 py-1 tabular-nums" />
        </label>
        <label className="flex items-center gap-1">
          <span className="text-[#5F564D]">Free ≥</span>
          <input type="number" value={freeOver} onChange={(e) => setFreeOver(e.target.value)} placeholder="—" className="w-20 border border-[#D8CEC0] bg-[#FAF8F5] px-2 py-1 tabular-nums" />
        </label>
        <select value={dutyMode} onChange={(e) => setDutyMode(e.target.value as "DDP" | "DDU")} className="border border-[#D8CEC0] bg-[#FAF8F5] px-2 py-1">
          <option value="DDP">DDP</option>
          <option value="DDU">DDU</option>
        </select>
        <button type="button" disabled={isPending} onClick={save} className="bg-[#181615] px-3 py-1 font-semibold uppercase tracking-wider text-white">
          {saved ? "Saved" : "Save"}
        </button>
      </div>
    </div>
  );
}


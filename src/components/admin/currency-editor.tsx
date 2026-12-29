"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateCurrencyRateAction } from "@/actions/admin";

export function CurrencyRateEditor({
  currency,
}: {
  currency: {
    code: string;
    name: string;
    symbol: string;
    rateFromBase: number;
    minorUnitDigits: number;
    isBase: boolean;
    isActive: boolean;
  };
}) {
  const router = useRouter();
  const [rate, setRate] = useState(String(currency.rateFromBase));
  const [active, setActive] = useState(currency.isActive);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  const save = () => {
    setSaved(false);
    startTransition(async () => {
      await updateCurrencyRateAction(currency.code, Number(rate), currency.isBase ? true : active);
      setSaved(true);
      router.refresh();
    });
  };

  return (
    <tr className="text-xs">
      <td className="px-4 py-3 font-semibold">{currency.code} ({currency.symbol})</td>
      <td className="px-4 py-3">{currency.name}</td>
      <td className="px-4 py-3">
        <input
          type="number"
          step="any"
          disabled={currency.isBase}
          value={rate}
          onChange={(e) => setRate(e.target.value)}
          className="w-28 border border-[#D8CEC0] bg-[#FAF8F5] px-2 py-1 tabular-nums disabled:opacity-50"
        />
      </td>
      <td className="px-4 py-3 tabular-nums">{currency.minorUnitDigits}</td>
      <td className="px-4 py-3">
        <label className="inline-flex items-center gap-1.5">
          <input
            type="checkbox"
            disabled={currency.isBase}
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
          />
          <span>{currency.isBase ? "Base (locked)" : active ? "Active" : "Hidden"}</span>
        </label>
      </td>
      <td className="px-4 py-3 text-right">
        {!currency.isBase && (
          <button type="button" disabled={isPending} onClick={save} className="bg-[#181615] px-3 py-1 font-semibold uppercase tracking-wider text-white">
            {saved ? "Saved" : "Update"}
          </button>
        )}
      </td>
    </tr>
  );
}


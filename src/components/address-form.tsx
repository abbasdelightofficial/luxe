"use client";

import { useActionState } from "react";
import { SUPPORTED_COUNTRIES } from "@/lib/shipping";
import { saveAddressAction } from "@/actions/store";

export function AddressForm() {
  const [state, action, isPending] = useActionState(saveAddressAction, null);

  return (
    <form action={action} className="space-y-4 border border-[#E2D9CD] bg-white p-6">
      <h2 className="font-serif text-2xl text-[#181615]">Add International Address</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">Label</label>
          <input name="label" defaultValue="Home" className="mt-1 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">Country</label>
          <select name="countryCode" defaultValue="GB" className="mt-1 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm">
            {SUPPORTED_COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">Full Name</label>
          <input name="fullName" required className="mt-1 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">Phone</label>
          <input name="phone" required className="mt-1 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">Address Line 1</label>
          <input name="line1" required className="mt-1 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">City</label>
          <input name="city" required className="mt-1 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">Postal / ZIP Code</label>
          <input name="postalCode" required className="mt-1 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm" />
        </div>
      </div>
      {state?.error && <p className="text-xs text-[#8E2F2C]">{state.error}</p>}
      {state?.ok && <p className="text-xs text-[#264E3B]">Address saved.</p>}
      <button
        type="submit"
        disabled={isPending}
        className="bg-[#181615] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5]"
      >
        {isPending ? "Saving..." : "Save Address"}
      </button>
    </form>
  );
}


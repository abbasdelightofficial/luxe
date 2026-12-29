"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateCustomerNotesAction } from "@/actions/admin";

export function CustomerNotesForm({
  userId,
  initialNotes,
}: {
  userId: string;
  initialNotes: string;
}) {
  const router = useRouter();
  const [notes, setNotes] = useState(initialNotes);
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    startTransition(async () => {
      const res = await updateCustomerNotesAction(userId, notes);
      if (res.ok) {
        setMsg("Client note saved & logged.");
        router.refresh();
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 border border-[#E2D9CD] bg-white p-6">
      <h2 className="font-serif text-2xl text-[#181615]">Internal CRM Notes</h2>
      <p className="text-xs text-[#5F564D]">
        Track cap measurements, preferred parting side, lace tint notes, or VIP service history.
      </p>
      <textarea
        rows={5}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="e.g. Prefers 22.25&quot; Medium cap with slightly tinted HD lace and left side part..."
        className="w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#8A6B44]"
      />
      {msg && <p className="text-xs font-medium text-[#2F5D46]">{msg}</p>}
      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-[#181615] py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] transition hover:bg-[#2E2723] disabled:opacity-50"
      >
        {isPending ? "Saving..." : "Save Client Note"}
      </button>
    </form>
  );
}


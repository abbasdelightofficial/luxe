"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { Scale, X } from "lucide-react";

interface CompareItem {
  id: string;
  slug: string;
  name: string;
  imageUrl: string;
}

interface CompareContextValue {
  items: CompareItem[];
  toggle: (item: CompareItem) => void;
  has: (id: string) => boolean;
  clear: () => void;
}

const CompareContext = createContext<CompareContextValue>({
  items: [],
  toggle: () => {},
  has: () => false,
  clear: () => {},
});

const STORAGE_KEY = "luxe_compare_ids_v1";

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CompareItem[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CompareItem[];
        if (Array.isArray(parsed)) setItems(parsed.slice(0, 3));
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items]);

  const toggle = (item: CompareItem) => {
    setItems((prev) => {
      if (prev.some((i) => i.id === item.id)) {
        return prev.filter((i) => i.id !== item.id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), item];
      }
      return [...prev, item];
    });
  };

  const has = (id: string) => items.some((i) => i.id === id);
  const clear = () => setItems([]);

  return (
    <CompareContext.Provider value={{ items, toggle, has, clear }}>
      {children}
      {items.length > 0 && (
        <div
          className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full border border-[#3C342E] bg-[#181615] px-4 py-2.5 text-[#FAF8F5] shadow-xl"
          role="status"
          aria-live="polite"
        >
          <Scale className="h-4 w-4 text-[#C9AE86]" />
          <span className="text-xs font-medium tracking-wide whitespace-nowrap">
            Compare ({items.length}/3)
          </span>
          <Link
            href={`/compare?slugs=${items.map((i) => encodeURIComponent(i.slug)).join(",")}`}
            className="rounded-full bg-[#FAF8F5] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#181615] transition hover:bg-[#EAE1D5]"
          >
            View
          </Link>
          <button
            type="button"
            onClick={clear}
            aria-label="Clear compare list"
            className="rounded-full p-1 text-[#B8AEA2] transition hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  return useContext(CompareContext);
}


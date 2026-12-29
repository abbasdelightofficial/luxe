"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

export function Reveal({
  children,
  className,
  delayMs = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = el.getBoundingClientRect();
    if (rect.top > window.innerHeight * 0.92) {
      setVisible(false);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-reveal={visible ? "shown" : "hidden"}
      style={{ transitionDelay: visible ? `${delayMs}ms` : "0ms" }}
      className={cn("luxe-reveal", className)}
    >
      {children}
    </div>
  );
}

const MARQUEE_ITEMS = [
  "Single-Donor Raw Human Hair",
  "0.03mm Invisible Swiss HD Lace",
  "DHL Express to 20+ Countries",
  "DDP Duties Included · US, UK & EU",
  "6 Live Local Currencies",
  "Pre-Plucked & Bleached Micro-Knots",
  "24-Hour Ready-to-Ship Dispatch",
  "14-Day Unworn Exchange Guarantee",
];

export function EditorialMarquee() {
  const [paused, setPaused] = useState(false);

  return (
    <div className="relative flex items-center border-y border-[#E2D9CD] bg-[#181615] py-3 text-[#EAE1D5]">
      <div className="flex-1 overflow-hidden">
        <div className="luxe-marquee-track items-center gap-10" data-paused={paused ? "true" : "false"}>
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="flex items-center gap-10 text-[11px] font-medium uppercase tracking-[0.22em] whitespace-nowrap"
            >
              <span>{item}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#B89B72]" aria-hidden="true" />
            </span>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? "Play announcement ticker" : "Pause announcement ticker"}
        className="z-10 mr-3 ml-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#3E352E] bg-[#181615] text-[#C9AE86] transition hover:border-[#C9AE86] hover:text-white"
      >
        {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
      </button>
    </div>
  );
}


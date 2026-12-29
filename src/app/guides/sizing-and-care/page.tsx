import Link from "next/link";
import { StorefrontShell } from "@/components/storefront-shell";
import { Reveal } from "@/components/editorial-motion";

export default function SizingAndCarePage() {
  return (
    <StorefrontShell>
      <div className="border-b border-[#E2D9CD] bg-[#F3EDE4]/70">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6B44]">
            Atelier Reference Guide
          </p>
          <h1 className="mt-2 font-serif text-4xl font-light text-[#181615] sm:text-5xl">
            Cap Sizing, Length &amp; Care
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#4C443C]">
            Choose your perfect fit and keep single-donor human hair supple, tangle-free, and
            luminous for years of international wear.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl space-y-14 px-4 py-14 sm:px-6">
        <Reveal>
          <h2 className="font-serif text-3xl text-[#181615]">1. How to Measure Your Cap Size</h2>
          <p className="mt-2 text-sm text-[#4C443C]">
            Wrap a soft tape measure flat against your braided-down hair around your natural
            hairline, behind the ears, and across the nape.
          </p>
          <div className="mt-6 overflow-x-auto border border-[#E2D9CD] bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2D9CD] bg-[#F3EDE4]/60 text-xs uppercase tracking-wider text-[#7D6951]">
                <tr>
                  <th className="px-5 py-3">Cap Size</th>
                  <th className="px-5 py-3">Circumference</th>
                  <th className="px-5 py-3">Front to Nape</th>
                  <th className="px-5 py-3">Ear to Ear</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE1D5] tabular-nums">
                <tr><td className="px-5 py-3 font-medium">Small</td><td className="px-5 py-3">21&quot; – 21.5&quot;</td><td className="px-5 py-3">13.5&quot;</td><td className="px-5 py-3">11.5&quot;</td></tr>
                <tr><td className="px-5 py-3 font-medium">Medium (Standard)</td><td className="px-5 py-3">22&quot; – 22.5&quot;</td><td className="px-5 py-3">14.25&quot;</td><td className="px-5 py-3">12.5&quot;</td></tr>
                <tr><td className="px-5 py-3 font-medium">Large</td><td className="px-5 py-3">23&quot; – 23.5&quot;</td><td className="px-5 py-3">15&quot;</td><td className="px-5 py-3">13.5&quot;</td></tr>
              </tbody>
            </table>
          </div>
        </Reveal>

        <Reveal>
          <h2 className="font-serif text-3xl text-[#181615]">2. Density Selection</h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { d: "150%", name: "Everyday Natural", desc: "Effortless, breathable movement that closely mirrors natural silk-pressed density." },
              { d: "180%", name: "Signature Full", desc: "Our bestseller. Lush crown volume without heaviness, suited for both waves and sleek styles." },
              { d: "200%", name: "Couture Glamour", desc: "High-impact fullness ideal for 24\"–28\" lengths, editorial events, and deep layered waves." },
            ].map((item) => (
              <div key={item.d} className="border border-[#E2D9CD] bg-white p-5">
                <p className="font-serif text-3xl text-[#8A6B44]">{item.d}</p>
                <h3 className="mt-1 font-sans text-xs font-semibold uppercase tracking-wider text-[#181615]">{item.name}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5F564D]">{item.desc}</p>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal>
          <h2 className="font-serif text-3xl text-[#181615]">3. Stretched vs Natural Length</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4C443C]">
            All LUXE TRESSES wigs are measured from crown to tip with strands <strong>pulled straight</strong>.
            Body Wave appears roughly 1.5–2 inches shorter when curled, and Deep Curl sits 2.5–3.5 inches
            higher when dry and coiled.
          </p>
        </Reveal>

        <Reveal>
          <h2 className="font-serif text-3xl text-[#181615]">4. Longevity &amp; Wash Ritual</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#4C443C]">
            <li>Co-wash every 10–14 wears in lukewarm water with sulphate-free hydrating cleanser.</li>
            <li>Detangle from ends upward with a wide-tooth comb while conditioner is still in the hair.</li>
            <li>Always apply heat protectant before styling tools (keep below 200°C / 390°F, lower for blonde tones).</li>
            <li>Store on a linen canvas block or inside the complimentary satin dust bag to protect Swiss HD lace.</li>
          </ul>
          <Link
            href="/shop"
            className="luxe-btn-sheen mt-8 inline-block bg-[#181615] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF8F5]"
          >
            Browse Wigs &amp; Units
          </Link>
        </Reveal>
      </div>
    </StorefrontShell>
  );
}


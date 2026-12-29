import { notFound } from "next/navigation";
import { StorefrontShell } from "@/components/storefront-shell";

const POLICIES: Record<string, { title: string; eyebrow: string; sections: Array<{ heading: string; body: string }> }> = {
  shipping: {
    eyebrow: "Global Logistics",
    title: "International Shipping & Customs Duties",
    sections: [
      {
        heading: "Processing Lead Times",
        body: "Ready-to-ship units are dispatched within 1 business day after payment verification. Made-to-order specifications (custom colours, lengths, or cap sizes) require 4–7 business days in our finishing atelier prior to courier hand-off.",
      },
      {
        heading: "DDP — Duties & Taxes Included",
        body: "Orders shipped to the United States, United Kingdom, Canada, and European Union via DHL Express Priority are delivered DDP (Delivered Duty Paid). Your checkout total reflects the full landed price with no surprise courier bills at the door.",
      },
      {
        heading: "DDU — Import Duties Payable on Delivery",
        body: "Shipments to Nigeria, West Africa, Australia, and Rest of World travel fully tracked via DHL Express on DDU terms. Local customs authorities may assess import VAT or clearance fees upon arrival.",
      },
    ],
  },
  returns: {
    eyebrow: "Client Assurance",
    title: "Hygiene Seal & Returns Policy",
    sections: [
      {
        heading: "14-Day Exchange & Return Window",
        body: "Because luxury human hair is a hygiene-sensitive personal item, units may only be returned or exchanged within 14 days of delivery if completely unworn, unwashed, unaltered, and returned in original packaging with the lace intact and uncut.",
      },
      {
        heading: "Pre-Cut or Custom-Toned Units",
        body: "Custom-coloured made-to-order pieces and units with trimmed lace, bleached alterations, or product residue cannot be resold and are therefore ineligible for return unless faulty on arrival.",
      },
    ],
  },
  privacy: {
    eyebrow: "Data Protection",
    title: "Privacy & Security",
    sections: [
      {
        heading: "Payment Security",
        body: "LUXE TRESSES never stores raw payment card numbers on our servers. Live payments are tokenized through PCI-compliant Stripe Checkout and confirmed server-side via signed webhooks.",
      },
      {
        heading: "Client Data Usage",
        body: "Contact, shipping, and order details are strictly used to fulfil your international order, share carrier tracking updates, and maintain your verified purchase history.",
      },
    ],
  },
  terms: {
    eyebrow: "Store Terms",
    title: "Terms of Service",
    sections: [
      {
        heading: "Currency & Exchange Rate Locking",
        body: "Displayed international currencies convert from our base USD catalogue using rates published in our store currency table. The exact exchange rate and converted total are permanently locked at checkout.",
      },
      {
        heading: "Portfolio Demonstration Notice",
        body: "LUXE TRESSES is a fictional luxury brand built to demonstrate production-grade full-stack e-commerce engineering. No real charges or physical shipments occur during demo mode.",
      },
    ],
  },
};

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const policy = POLICIES[slug];
  if (!policy) notFound();

  return (
    <StorefrontShell>
      <div className="border-b border-[#E2D9CD] bg-[#F3EDE4]/70">
        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6B44]">{policy.eyebrow}</p>
          <h1 className="mt-2 font-serif text-4xl font-light text-[#181615] sm:text-5xl">{policy.title}</h1>
        </div>
      </div>
      <div className="mx-auto max-w-3xl space-y-8 px-4 py-14 sm:px-6">
        {policy.sections.map((s) => (
          <section key={s.heading} className="border-b border-[#E2D9CD] pb-6 last:border-b-0">
            <h2 className="font-serif text-2xl text-[#181615]">{s.heading}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4C443C]">{s.body}</p>
          </section>
        ))}
      </div>
    </StorefrontShell>
  );
}


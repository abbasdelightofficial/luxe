"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import { createProductAction } from "@/actions/admin";

interface DraftVariant {
  sku: string;
  lengthInches: number;
  texture: string;
  colour: string;
  density: string;
  laceType: string;
  capSize: string;
  priceUsd: string;
  stockQty: number;
  fulfillmentType: "READY_TO_SHIP" | "MADE_TO_ORDER";
  processingDays: number;
}

export function NewProductForm({ categories }: { categories: Array<{ id: string; name: string }> }) {
  const [name, setName] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [hairOrigin, setHairOrigin] = useState("Single-Donor Raw Virgin Hair");
  const [hairGrade, setHairGrade] = useState("Double-Drawn Cuticle-Aligned");
  const [laceDetails, setLaceDetails] = useState("13×4 Ultra-Thin HD Transparent Lace");
  const [hairlineDetails, setHairlineDetails] = useState("Pre-plucked · Lightly bleached knots");
  const [longevityEstimate, setLongevityEstimate] = useState("3–5 years with proper care");
  const [careInstructions, setCareInstructions] = useState("Co-wash gently with sulphate-free cleanser and air dry on a stand.");
  const [imageUrl, setImageUrl] = useState("/images/wig-body-wave.jpg");
  const [isFeatured, setIsFeatured] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [variants, setVariants] = useState<DraftVariant[]>([
    {
      sku: "LT-NEW-20-180-M",
      lengthInches: 20,
      texture: "Body Wave",
      colour: "Natural 1B",
      density: "180%",
      laceType: "13×4 HD Frontal",
      capSize: "Medium",
      priceUsd: "420",
      stockQty: 5,
      fulfillmentType: "READY_TO_SHIP",
      processingDays: 1,
    },
  ]);

  const handleUpload = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/uploads", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error || "Upload failed");
      setImageUrl(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await createProductAction({
        name,
        subtitle,
        description,
        categoryId,
        hairOrigin,
        hairGrade,
        laceDetails,
        hairlineDetails,
        longevityEstimate,
        careInstructions,
        imageUrl,
        isFeatured,
        isBestseller: false,
        status: "ACTIVE",
        variants: variants.map((v) => ({
          sku: v.sku,
          lengthInches: Number(v.lengthInches),
          texture: v.texture,
          colour: v.colour,
          colourHex: "#1E1815",
          density: v.density,
          laceType: v.laceType,
          capSize: v.capSize,
          priceMinor: Math.round(Number(v.priceUsd) * 100),
          stockQty: Number(v.stockQty),
          lowStockThreshold: 3,
          weightGrams: 360,
          fulfillmentType: v.fulfillmentType,
          processingDays: Number(v.processingDays),
        })),
      });
      if (res?.error) setError(res.error);
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid grid-cols-1 gap-6 border border-[#E2D9CD] bg-white p-6 md:grid-cols-2">
        <div className="md:col-span-2">
          <h2 className="font-serif text-2xl">Product Details</h2>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">Product Name</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">Category</label>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="mt-1 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm">
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">Short Subtitle</label>
          <input required value={subtitle} onChange={(e) => setSubtitle(e.target.value)} className="mt-1 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">Full Description</label>
          <textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">Hair Origin</label>
          <input required value={hairOrigin} onChange={(e) => setHairOrigin(e.target.value)} className="mt-1 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">Hair Grade</label>
          <input required value={hairGrade} onChange={(e) => setHairGrade(e.target.value)} className="mt-1 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">Lace Details</label>
          <input required value={laceDetails} onChange={(e) => setLaceDetails(e.target.value)} className="mt-1 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">Hairline Details</label>
          <input required value={hairlineDetails} onChange={(e) => setHairlineDetails(e.target.value)} className="mt-1 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">Longevity Estimate</label>
          <input required value={longevityEstimate} onChange={(e) => setLongevityEstimate(e.target.value)} className="mt-1 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">Primary Image URL or Upload</label>
          <div className="mt-1 flex gap-2">
            <input required value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="flex-1 border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm" />
            <label className="inline-flex cursor-pointer items-center gap-1.5 border border-[#181615] px-3 py-2 text-xs font-semibold uppercase">
              <Upload className="h-3.5 w-3.5" />
              {uploading ? "..." : "Upload"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleUpload(f);
                }}
              />
            </label>
          </div>
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#4C443C]">Care Instructions</label>
          <textarea required rows={2} value={careInstructions} onChange={(e) => setCareInstructions(e.target.value)} className="mt-1 w-full border border-[#D8CEC0] bg-[#FAF8F5] px-3 py-2 text-sm" />
        </div>
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
          Feature on Homepage
        </label>
      </div>

      {/* Variants */}
      <div className="border border-[#E2D9CD] bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl">SKU Variant Matrix</h2>
          <button
            type="button"
            onClick={() =>
              setVariants((prev) => [
                ...prev,
                {
                  sku: `LT-NEW-${Date.now().toString().slice(-4)}`,
                  lengthInches: 22,
                  texture: "Body Wave",
                  colour: "Natural 1B",
                  density: "180%",
                  laceType: "13×4 HD Frontal",
                  capSize: "Medium",
                  priceUsd: "485",
                  stockQty: 3,
                  fulfillmentType: "READY_TO_SHIP",
                  processingDays: 1,
                },
              ])
            }
            className="inline-flex items-center gap-1 border border-[#181615] px-3 py-1.5 text-xs font-semibold uppercase tracking-wider"
          >
            <Plus className="h-3.5 w-3.5" /> Add SKU
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {variants.map((v, idx) => (
            <div key={idx} className="grid grid-cols-2 gap-2 border border-[#EAE1D5] bg-[#FAF8F5] p-3 text-xs md:grid-cols-8">
              <input value={v.sku} onChange={(e) => setVariants((p) => p.map((x, i) => i === idx ? { ...x, sku: e.target.value } : x))} placeholder="SKU" className="border border-[#D8CEC0] bg-white px-2 py-1.5" />
              <input type="number" value={v.lengthInches} onChange={(e) => setVariants((p) => p.map((x, i) => i === idx ? { ...x, lengthInches: Number(e.target.value) } : x))} placeholder="Inches" className="border border-[#D8CEC0] bg-white px-2 py-1.5" />
              <input value={v.texture} onChange={(e) => setVariants((p) => p.map((x, i) => i === idx ? { ...x, texture: e.target.value } : x))} placeholder="Texture" className="border border-[#D8CEC0] bg-white px-2 py-1.5" />
              <input value={v.colour} onChange={(e) => setVariants((p) => p.map((x, i) => i === idx ? { ...x, colour: e.target.value } : x))} placeholder="Colour" className="border border-[#D8CEC0] bg-white px-2 py-1.5" />
              <input value={v.density} onChange={(e) => setVariants((p) => p.map((x, i) => i === idx ? { ...x, density: e.target.value } : x))} placeholder="Density" className="border border-[#D8CEC0] bg-white px-2 py-1.5" />
              <input type="number" value={v.priceUsd} onChange={(e) => setVariants((p) => p.map((x, i) => i === idx ? { ...x, priceUsd: e.target.value } : x))} placeholder="USD Price" className="border border-[#D8CEC0] bg-white px-2 py-1.5" />
              <input type="number" value={v.stockQty} onChange={(e) => setVariants((p) => p.map((x, i) => i === idx ? { ...x, stockQty: Number(e.target.value) } : x))} placeholder="Stock" className="border border-[#D8CEC0] bg-white px-2 py-1.5" />
              <button
                type="button"
                disabled={variants.length === 1}
                onClick={() => setVariants((p) => p.filter((_, i) => i !== idx))}
                aria-label="Remove variant"
                className="flex items-center justify-center border border-[#D8CEC0] bg-white text-[#8E2F2C] disabled:opacity-30"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {error && <p className="text-xs text-[#8E2F2C]">{error}</p>}

      <button
        type="submit"
        disabled={isPending}
        className="bg-[#181615] px-8 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF8F5]"
      >
        {isPending ? "Creating Product..." : "Publish Product"}
      </button>
    </form>
  );
}


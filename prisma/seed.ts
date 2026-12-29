import { PrismaClient, DiscountType, DutyMode, FulfillmentStatus, FulfillmentType, PaymentStatus, ReviewStatus, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding LUXE TRESSES database...");

  // 1. Currencies (USD base + GBP, EUR, CAD, AUD, NGN)
  const currencies = [
    { code: "USD", name: "US Dollar", symbol: "$", rateFromBase: 1.0, minorUnitDigits: 2, isBase: true },
    { code: "GBP", name: "British Pound", symbol: "£", rateFromBase: 0.79, minorUnitDigits: 2, isBase: false },
    { code: "EUR", name: "Euro", symbol: "€", rateFromBase: 0.92, minorUnitDigits: 2, isBase: false },
    { code: "CAD", name: "Canadian Dollar", symbol: "CA$", rateFromBase: 1.38, minorUnitDigits: 2, isBase: false },
    { code: "AUD", name: "Australian Dollar", symbol: "A$", rateFromBase: 1.52, minorUnitDigits: 2, isBase: false },
    { code: "NGN", name: "Nigerian Naira", symbol: "₦", rateFromBase: 1580.0, minorUnitDigits: 0, isBase: false },
  ];

  for (const c of currencies) {
    await prisma.currencyRate.upsert({
      where: { code: c.code },
      update: c,
      create: c,
    });
  }

  // 2. Shipping Zones & Rates
  const zoneDefs = [
    {
      name: "United States & Canada",
      countryCodes: ["US", "CA"],
      isDefault: false,
      rates: [
        {
          label: "Express Courier (Duties Included)",
          carrier: "DHL Express",
          dutyMode: DutyMode.DDP,
          basePriceMinor: 1800,
          perKgPriceMinor: 400,
          freeOverBaseMinor: 45000,
          minBusinessDays: 2,
          maxBusinessDays: 4,
          signatureRequired: true,
        },
        {
          label: "Standard International",
          carrier: "FedEx Connect",
          dutyMode: DutyMode.DDU,
          basePriceMinor: 1200,
          perKgPriceMinor: 250,
          freeOverBaseMinor: 35000,
          minBusinessDays: 5,
          maxBusinessDays: 8,
          signatureRequired: false,
        },
      ],
    },
    {
      name: "United Kingdom",
      countryCodes: ["GB"],
      isDefault: false,
      rates: [
        {
          label: "Priority Air (Duties Included)",
          carrier: "DHL Express",
          dutyMode: DutyMode.DDP,
          basePriceMinor: 2000,
          perKgPriceMinor: 400,
          freeOverBaseMinor: 45000,
          minBusinessDays: 2,
          maxBusinessDays: 4,
          signatureRequired: true,
        },
      ],
    },
    {
      name: "European Union",
      countryCodes: ["FR", "DE", "NL", "IT", "ES", "IE", "BE", "SE", "PT", "AT"],
      isDefault: false,
      rates: [
        {
          label: "DHL Express EU (Duties Included)",
          carrier: "DHL Express",
          dutyMode: DutyMode.DDP,
          basePriceMinor: 2400,
          perKgPriceMinor: 500,
          freeOverBaseMinor: 55000,
          minBusinessDays: 3,
          maxBusinessDays: 5,
          signatureRequired: true,
        },
      ],
    },
    {
      name: "Nigeria & West Africa",
      countryCodes: ["NG", "GH", "SN", "CI"],
      isDefault: false,
      rates: [
        {
          label: "International Priority Air",
          carrier: "DHL Express",
          dutyMode: DutyMode.DDU,
          basePriceMinor: 2800,
          perKgPriceMinor: 600,
          freeOverBaseMinor: 65000,
          minBusinessDays: 3,
          maxBusinessDays: 6,
          signatureRequired: true,
        },
      ],
    },
    {
      name: "Rest of World",
      countryCodes: ["AU", "NZ", "ZA", "AE", "SG", "JP", "BR"],
      isDefault: true,
      rates: [
        {
          label: "Global Tracked Courier",
          carrier: "DHL Express",
          dutyMode: DutyMode.DDU,
          basePriceMinor: 3200,
          perKgPriceMinor: 700,
          freeOverBaseMinor: 75000,
          minBusinessDays: 4,
          maxBusinessDays: 9,
          signatureRequired: true,
        },
      ],
    },
  ];

  const rateLookup: Record<string, string> = {};
  for (const z of zoneDefs) {
    const zone = await prisma.shippingZone.upsert({
      where: { name: z.name },
      update: { countryCodes: z.countryCodes, isDefault: z.isDefault, isActive: true },
      create: { name: z.name, countryCodes: z.countryCodes, isDefault: z.isDefault, isActive: true },
    });
    const existingRates = await prisma.shippingRate.findMany({ where: { zoneId: zone.id } });
    if (existingRates.length === 0) {
      for (const r of z.rates) {
        const created = await prisma.shippingRate.create({ data: { ...r, zoneId: zone.id } });
        rateLookup[`${z.name}:${r.label}`] = created.id;
      }
    } else {
      for (const r of existingRates) {
        rateLookup[`${z.name}:${r.label}`] = r.id;
      }
    }
  }

  // 3. Categories
  const categoryDefs = [
    {
      name: "HD Lace Frontals",
      slug: "hd-lace-frontals",
      description: "Ear-to-ear 13×4 and 13×6 ultra-thin Swiss HD lace units built for seamless melt and deep parting.",
      imageUrl: "/images/wig-deep-curl.jpg",
      sortOrder: 1,
    },
    {
      name: "Closure Wigs",
      slug: "closure-wigs",
      description: "Effortless glueless 4×4 and 5×5 HD closure constructions ideal for everyday luxury wear.",
      imageUrl: "/images/wig-sleek-bob.jpg",
      sortOrder: 2,
    },
    {
      name: "Ready to Ship",
      slug: "ready-to-ship",
      description: "Pre-plucked, custom-finished signature wigs stocked for 24-hour international dispatch.",
      imageUrl: "/images/wig-body-wave.jpg",
      sortOrder: 3,
    },
    {
      name: "Couture Colour",
      slug: "couture-colour",
      description: "Hand-toned dimensional honey blonde, espresso, and deep burgundy editions crafted by our colourists.",
      imageUrl: "/images/wig-honey-blonde.jpg",
      sortOrder: 4,
    },
    {
      name: "Hair Bundles",
      slug: "hair-bundles",
      description: "Double-drawn 100g virgin and raw single-donor weft bundles for custom installs and volume.",
      imageUrl: "/images/bundles-editorial.svg",
      sortOrder: 5,
    },
  ];

  const catMap = new Map<string, string>();
  for (const c of categoryDefs) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: c,
      create: c,
    });
    catMap.set(c.slug, cat.id);
  }

  // 4. Products & Variant SKU Matrices
  const productsData = [
    {
      name: "Amara Raw Deep Curl Frontal",
      slug: "amara-raw-deep-curl",
      subtitle: "Single-donor raw curly unit with undetectable 13×4 HD Swiss lace.",
      description:
        "Hand-selected for springy, defined spirals that retain natural bounce through repeated washes. Amara arrives pre-plucked with lightly bleached micro-knots and a breathable adjustable elastic band for secure glueless or adhesive wear.",
      categorySlug: "hd-lace-frontals",
      hairOrigin: "Single-Donor Raw Southeast Asian",
      hairGrade: "Raw Unprocessed (Cuticle-Aligned)",
      laceDetails: "13×4 Ultra-Thin HD Transparent Lace (0.03mm)",
      hairlineDetails: "Pre-plucked natural hairline · Lightly bleached knots",
      longevityEstimate: "3–5 years with proper care",
      careInstructions:
        "Co-wash bi-weekly with sulphate-free hydrating cleanser. Detangle gently from ends upward on damp hair using a wide-tooth comb and air-dry on a canvas stand. Seal ends with lightweight argan serum.",
      isFeatured: true,
      isBestseller: true,
      images: [
        { url: "/images/wig-deep-curl.jpg", altText: "Amara Raw Deep Curl Frontal portrait in warm studio light" },
        { url: "/images/lace-detail.jpg", altText: "Ultra-thin HD transparent Swiss lace hairline close-up" },
      ],
      variants: [
        { sku: "LT-AMR-18-150-M", lengthInches: 18, texture: "Deep Curl", colour: "Natural 1B", colourHex: "#1E1815", density: "150%", laceType: "13×4 HD Frontal", capSize: "Medium", priceMinor: 42000, compareAtPriceMinor: 48000, stockQty: 7, weightGrams: 340, fulfillmentType: FulfillmentType.READY_TO_SHIP, processingDays: 1 },
        { sku: "LT-AMR-20-180-M", lengthInches: 20, texture: "Deep Curl", colour: "Natural 1B", colourHex: "#1E1815", density: "180%", laceType: "13×4 HD Frontal", capSize: "Medium", priceMinor: 48500, compareAtPriceMinor: 54000, stockQty: 5, weightGrams: 380, fulfillmentType: FulfillmentType.READY_TO_SHIP, processingDays: 1 },
        { sku: "LT-AMR-22-180-M", lengthInches: 22, texture: "Deep Curl", colour: "Natural 1B", colourHex: "#1E1815", density: "180%", laceType: "13×4 HD Frontal", capSize: "Medium", priceMinor: 54500, compareAtPriceMinor: null, stockQty: 2, weightGrams: 410, fulfillmentType: FulfillmentType.READY_TO_SHIP, processingDays: 1 },
        { sku: "LT-AMR-24-200-L", lengthInches: 24, texture: "Deep Curl", colour: "Natural 1B", colourHex: "#1E1815", density: "200%", laceType: "13×6 HD Frontal", capSize: "Large", priceMinor: 63500, compareAtPriceMinor: null, stockQty: 4, weightGrams: 460, fulfillmentType: FulfillmentType.MADE_TO_ORDER, processingDays: 5 },
        { sku: "LT-AMR-20-180-S", lengthInches: 20, texture: "Deep Curl", colour: "Natural 1B", colourHex: "#1E1815", density: "180%", laceType: "13×4 HD Frontal", capSize: "Small", priceMinor: 48500, compareAtPriceMinor: null, stockQty: 3, weightGrams: 370, fulfillmentType: FulfillmentType.MADE_TO_ORDER, processingDays: 4 },
      ],
    },
    {
      name: "Celeste Brazilian Body Wave",
      slug: "celeste-brazilian-body-wave",
      subtitle: "Effortless sculptural S-waves crafted on a glueless 5×5 or 13×4 HD lace cap.",
      description:
        "Our most-requested silhouette for effortless international travel and occasion styling. Celeste holds soft barrel waves and sleek flat-iron finishes equally well, offering thick, double-drawn ends from crown to tip.",
      categorySlug: "ready-to-ship",
      hairOrigin: "Virgin Brazilian Single-Origin",
      hairGrade: "Double-Drawn Virgin Hair",
      laceDetails: "5×5 HD Closure or 13×4 HD Frontal",
      hairlineDetails: "Pre-plucked · Custom baby-hair framing",
      longevityEstimate: "2.5–4 years with regular care",
      careInstructions:
        "Wash gently in lukewarm water every 10–14 wears. Apply lightweight heat protectant before curling or straightening up to 200°C / 390°F. Store in the included satin dust bag.",
      isFeatured: true,
      isBestseller: true,
      images: [
        { url: "/images/wig-body-wave.jpg", altText: "Celeste Brazilian Body Wave editorial texture plate" },
        { url: "/images/lace-detail.jpg", altText: "HD lace construction reference" },
      ],
      variants: [
        { sku: "LT-CEL-16-150-M", lengthInches: 16, texture: "Body Wave", colour: "Natural 1B", colourHex: "#1D1917", density: "150%", laceType: "5×5 HD Closure", capSize: "Medium", priceMinor: 32500, compareAtPriceMinor: 37000, stockQty: 9, weightGrams: 310, fulfillmentType: FulfillmentType.READY_TO_SHIP, processingDays: 1 },
        { sku: "LT-CEL-20-180-M", lengthInches: 20, texture: "Body Wave", colour: "Natural 1B", colourHex: "#1D1917", density: "180%", laceType: "5×5 HD Closure", capSize: "Medium", priceMinor: 39500, compareAtPriceMinor: null, stockQty: 6, weightGrams: 350, fulfillmentType: FulfillmentType.READY_TO_SHIP, processingDays: 1 },
        { sku: "LT-CEL-22-180-M", lengthInches: 22, texture: "Body Wave", colour: "Natural 1B", colourHex: "#1D1917", density: "180%", laceType: "13×4 HD Frontal", capSize: "Medium", priceMinor: 46500, compareAtPriceMinor: null, stockQty: 4, weightGrams: 390, fulfillmentType: FulfillmentType.READY_TO_SHIP, processingDays: 1 },
        { sku: "LT-CEL-26-200-M", lengthInches: 26, texture: "Body Wave", colour: "Natural 1B", colourHex: "#1D1917", density: "200%", laceType: "13×4 HD Frontal", capSize: "Medium", priceMinor: 56500, compareAtPriceMinor: 62000, stockQty: 1, weightGrams: 440, fulfillmentType: FulfillmentType.READY_TO_SHIP, processingDays: 1 },
      ],
    },
    {
      name: "Soraia Satin Bone Straight",
      slug: "soraia-satin-bone-straight",
      subtitle: "Mirror-gloss, ultra-sleek glass hair on an expansive 13×6 HD frontal.",
      description:
        "Precision-aligned cuticles give Soraia its unmistakable liquid drape. Designed for razor-sharp middle or deep side parts, the 13×6 Swiss film frontal disappears seamlessly under every skin tone.",
      categorySlug: "hd-lace-frontals",
      hairOrigin: "Single-Donor Raw Vietnamese",
      hairGrade: "Raw Super Double-Drawn",
      laceDetails: "13×6 Ultra-Thin HD Frontal",
      hairlineDetails: "Micro-plucked hairline · Transparent Swiss knots",
      longevityEstimate: "4–5+ years with gentle care",
      careInstructions:
        "Wrap in silk scarf overnight to preserve glass-straight finish. Use minimal oil serum so strands remain fluid and weightless.",
      isFeatured: true,
      isBestseller: false,
      images: [
        { url: "/images/wig-silk-straight.jpg", altText: "Soraia Satin Bone Straight studio texture plate" },
        { url: "/images/lace-detail.jpg", altText: "HD lace parting detail" },
      ],
      variants: [
        { sku: "LT-SOR-22-180-M", lengthInches: 22, texture: "Straight", colour: "Jet Black 1", colourHex: "#0E0D0D", density: "180%", laceType: "13×6 HD Frontal", capSize: "Medium", priceMinor: 51000, compareAtPriceMinor: null, stockQty: 5, weightGrams: 390, fulfillmentType: FulfillmentType.READY_TO_SHIP, processingDays: 1 },
        { sku: "LT-SOR-26-200-M", lengthInches: 26, texture: "Straight", colour: "Jet Black 1", colourHex: "#0E0D0D", density: "200%", laceType: "13×6 HD Frontal", capSize: "Medium", priceMinor: 64500, compareAtPriceMinor: 71000, stockQty: 2, weightGrams: 460, fulfillmentType: FulfillmentType.READY_TO_SHIP, processingDays: 1 },
        { sku: "LT-SOR-28-200-L", lengthInches: 28, texture: "Straight", colour: "Jet Black 1", colourHex: "#0E0D0D", density: "200%", laceType: "13×6 HD Frontal", capSize: "Large", priceMinor: 71000, compareAtPriceMinor: null, stockQty: 3, weightGrams: 495, fulfillmentType: FulfillmentType.MADE_TO_ORDER, processingDays: 6 },
      ],
    },
    {
      name: "Soleil Honey Blonde Wave",
      slug: "soleil-honey-blonde-wave",
      subtitle: "Hand-painted #27 honey gold waves with softly shadowed 1B roots.",
      description:
        "Coloured in small studio batches for silky integrity without brassiness. Soleil transitions naturally from a deep espresso root into luminous champagne-honey ribbons.",
      categorySlug: "couture-colour",
      hairOrigin: "Virgin Brazilian Single-Origin",
      hairGrade: "Custom-Toned Virgin Hair",
      laceDetails: "13×4 HD Transparent Frontal",
      hairlineDetails: "Root-shadowed · Pre-plucked",
      longevityEstimate: "2–3 years with colour-safe care",
      careInstructions:
        "Always wash with purple-balanced or colour-safe sulphate-free shampoo. Apply deep conditioning mask every 2 washes to preserve luminous shine.",
      isFeatured: true,
      isBestseller: true,
      images: [
        { url: "/images/wig-honey-blonde.jpg", altText: "Soleil Honey Blonde Wave texture plate" },
        { url: "/images/lace-detail.jpg", altText: "Ultra-thin lace construction" },
      ],
      variants: [
        { sku: "LT-SOL-18-180-M", lengthInches: 18, texture: "Body Wave", colour: "Honey Blonde #27", colourHex: "#B88844", density: "180%", laceType: "13×4 HD Frontal", capSize: "Medium", priceMinor: 47500, compareAtPriceMinor: 53000, stockQty: 4, weightGrams: 350, fulfillmentType: FulfillmentType.READY_TO_SHIP, processingDays: 2 },
        { sku: "LT-SOL-22-180-M", lengthInches: 22, texture: "Body Wave", colour: "Honey Blonde #27", colourHex: "#B88844", density: "180%", laceType: "13×4 HD Frontal", capSize: "Medium", priceMinor: 55000, compareAtPriceMinor: null, stockQty: 3, weightGrams: 400, fulfillmentType: FulfillmentType.MADE_TO_ORDER, processingDays: 5 },
        { sku: "LT-SOL-24-200-M", lengthInches: 24, texture: "Body Wave", colour: "Honey Blonde #27", colourHex: "#B88844", density: "200%", laceType: "13×6 HD Frontal", capSize: "Medium", priceMinor: 62500, compareAtPriceMinor: null, stockQty: 2, weightGrams: 435, fulfillmentType: FulfillmentType.MADE_TO_ORDER, processingDays: 7 },
      ],
    },
    {
      name: "Noemi Parisian Blunt Bob",
      slug: "noemi-parisian-blunt-bob",
      subtitle: "Precision-cut chin-to-collarbone sleek bob with glueless 5×5 HD closure.",
      description:
        "Tailored in our finishing atelier for an immaculate, razor-even perimeter. Slip Noemi on in seconds with the integrated elastic band and comb-free comfort cap.",
      categorySlug: "closure-wigs",
      hairOrigin: "Virgin Cambodian & Brazilian Blend",
      hairGrade: "Double-Drawn Precision Cut",
      laceDetails: "5×5 HD Transparent Closure",
      hairlineDetails: "Pre-cut lace edge option · Bleached knots",
      longevityEstimate: "3+ years with daily wear",
      careInstructions:
        "Light pass with flat iron on low heat (170°C) refreshes the architectural blunt line. Store upright to prevent bent ends.",
      isFeatured: false,
      isBestseller: true,
      images: [
        { url: "/images/wig-sleek-bob.jpg", altText: "Noemi Parisian Blunt Bob studio plate" },
      ],
      variants: [
        { sku: "LT-NOE-10-150-S", lengthInches: 10, texture: "Straight", colour: "Jet Black 1", colourHex: "#121110", density: "150%", laceType: "5×5 HD Closure", capSize: "Small", priceMinor: 26500, compareAtPriceMinor: 31000, stockQty: 8, weightGrams: 240, fulfillmentType: FulfillmentType.READY_TO_SHIP, processingDays: 1 },
        { sku: "LT-NOE-12-180-M", lengthInches: 12, texture: "Straight", colour: "Jet Black 1", colourHex: "#121110", density: "180%", laceType: "5×5 HD Closure", capSize: "Medium", priceMinor: 29500, compareAtPriceMinor: null, stockQty: 11, weightGrams: 265, fulfillmentType: FulfillmentType.READY_TO_SHIP, processingDays: 1 },
        { sku: "LT-NOE-14-180-M", lengthInches: 14, texture: "Straight", colour: "Natural 1B", colourHex: "#1D1917", density: "180%", laceType: "5×5 HD Closure", capSize: "Medium", priceMinor: 33500, compareAtPriceMinor: null, stockQty: 5, weightGrams: 290, fulfillmentType: FulfillmentType.READY_TO_SHIP, processingDays: 1 },
      ],
    },
    {
      name: "Nadia Silk Press Kinky Straight",
      slug: "nadia-silk-press-kinky-straight",
      subtitle: "Authentic blow-out texture crafted for an impossibly natural crown.",
      description:
        "Micro-textured raw strands emulate a freshly blown-out silk press with featherlight volume. Zero artificial sheen — ideal for effortless everyday polish and protective styling.",
      categorySlug: "closure-wigs",
      hairOrigin: "Single-Donor Raw Textured",
      hairGrade: "Raw Yaki Blow-Out",
      laceDetails: "5×5 HD Closure",
      hairlineDetails: "Natural density hairline · Glueless fit",
      longevityEstimate: "3–4 years with proper care",
      careInstructions:
        "Detangle with paddle brush while dry or with leave-in mist. Press lightly for sleeker silk-press finish or air-dry for fuller blow-out volume.",
      isFeatured: false,
      isBestseller: false,
      images: [
        { url: "/images/wig-kinky-straight.jpg", altText: "Nadia Silk Press Kinky Straight studio plate" },
      ],
      variants: [
        { sku: "LT-NAD-16-150-M", lengthInches: 16, texture: "Kinky Straight", colour: "Espresso 1B", colourHex: "#241D19", density: "150%", laceType: "5×5 HD Closure", capSize: "Medium", priceMinor: 34500, compareAtPriceMinor: null, stockQty: 6, weightGrams: 320, fulfillmentType: FulfillmentType.READY_TO_SHIP, processingDays: 1 },
        { sku: "LT-NAD-18-180-M", lengthInches: 18, texture: "Kinky Straight", colour: "Espresso 1B", colourHex: "#241D19", density: "180%", laceType: "5×5 HD Closure", capSize: "Medium", priceMinor: 39000, compareAtPriceMinor: null, stockQty: 3, weightGrams: 360, fulfillmentType: FulfillmentType.READY_TO_SHIP, processingDays: 1 },
        { sku: "LT-NAD-22-180-L", lengthInches: 22, texture: "Kinky Straight", colour: "Espresso 1B", colourHex: "#241D19", density: "180%", laceType: "13×4 HD Frontal", capSize: "Large", priceMinor: 47500, compareAtPriceMinor: null, stockQty: 0, weightGrams: 410, fulfillmentType: FulfillmentType.MADE_TO_ORDER, processingDays: 7 },
      ],
    },
    {
      name: "Vesper Velvet Burgundy 99J",
      slug: "vesper-velvet-burgundy-99j",
      subtitle: "Rich merlot-wine loose wave edition with sculpted movement.",
      description:
        "A refined deep-wine undertone that glows subtly under daylight and reads effortlessly opulent by evening. Pre-styled with loose, touchable waves.",
      categorySlug: "couture-colour",
      hairOrigin: "Virgin Brazilian Single-Origin",
      hairGrade: "Custom-Toned Virgin Hair",
      laceDetails: "13×4 HD Transparent Frontal",
      hairlineDetails: "Pre-plucked · Tinted lace ready",
      longevityEstimate: "2–3.5 years with gentle care",
      careInstructions:
        "Wash in cool water to lock in burgundy pigment. Avoid high-alcohol styling sprays.",
      isFeatured: false,
      isBestseller: false,
      images: [
        { url: "/images/wig-burgundy-wave.jpg", altText: "Vesper Velvet Burgundy 99J studio plate" },
      ],
      variants: [
        { sku: "LT-VES-20-180-M", lengthInches: 20, texture: "Loose Wave", colour: "Burgundy 99J", colourHex: "#5C1B24", density: "180%", laceType: "13×4 HD Frontal", capSize: "Medium", priceMinor: 46000, compareAtPriceMinor: 52000, stockQty: 4, weightGrams: 375, fulfillmentType: FulfillmentType.READY_TO_SHIP, processingDays: 2 },
        { sku: "LT-VES-24-200-M", lengthInches: 24, texture: "Loose Wave", colour: "Burgundy 99J", colourHex: "#5C1B24", density: "200%", laceType: "13×4 HD Frontal", capSize: "Medium", priceMinor: 56500, compareAtPriceMinor: null, stockQty: 2, weightGrams: 430, fulfillmentType: FulfillmentType.MADE_TO_ORDER, processingDays: 5 },
      ],
    },
    {
      name: "Atelier Virgin Hair Bundle Trio",
      slug: "atelier-virgin-hair-bundle-trio",
      subtitle: "Three double-drawn 100g machine-weft bundles for full couture installs.",
      description:
        "Our signature weft bundles are reinforced to prevent shedding and maintain fullness right through the ends. Available in Natural 1B Body Wave, Straight, and Honey Blonde.",
      categorySlug: "hair-bundles",
      hairOrigin: "Single-Donor Virgin Hair",
      hairGrade: "Double-Drawn 100g × 3",
      laceDetails: "Reinforced Double Machine Weft",
      hairlineDetails: "Not applicable (pair with 5×5 or 13×4 HD lace)",
      longevityEstimate: "3–4 years reusable across installs",
      careInstructions:
        "Seal wefts if cutting during installation. Co-wash gently and air dry flat.",
      isFeatured: true,
      isBestseller: false,
      images: [
        { url: "/images/bundles-editorial.svg", altText: "Atelier Virgin Hair Bundle Trio still life" },
      ],
      variants: [
        { sku: "LT-BND-18-BW-1B", lengthInches: 18, texture: "Body Wave", colour: "Natural 1B", colourHex: "#1E1815", density: "300g Set", laceType: "Weft Bundles", capSize: "Standard", priceMinor: 24500, compareAtPriceMinor: 28000, stockQty: 14, weightGrams: 330, fulfillmentType: FulfillmentType.READY_TO_SHIP, processingDays: 1 },
        { sku: "LT-BND-22-ST-1B", lengthInches: 22, texture: "Straight", colour: "Jet Black 1", colourHex: "#121110", density: "300g Set", laceType: "Weft Bundles", capSize: "Standard", priceMinor: 29500, compareAtPriceMinor: null, stockQty: 9, weightGrams: 340, fulfillmentType: FulfillmentType.READY_TO_SHIP, processingDays: 1 },
        { sku: "LT-BND-22-BW-27", lengthInches: 22, texture: "Body Wave", colour: "Honey Blonde #27", colourHex: "#B88844", density: "300g Set", laceType: "Weft Bundles", capSize: "Standard", priceMinor: 33500, compareAtPriceMinor: null, stockQty: 3, weightGrams: 340, fulfillmentType: FulfillmentType.READY_TO_SHIP, processingDays: 1 },
      ],
    },
  ];

  const productMap = new Map<string, string>();
  const variantMap = new Map<string, { id: string; priceMinor: number; productName: string; slug: string; imageUrl: string; summary: string }>();

  for (const p of productsData) {
    const categoryId = catMap.get(p.categorySlug)!;
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        subtitle: p.subtitle,
        description: p.description,
        categoryId,
        hairOrigin: p.hairOrigin,
        hairGrade: p.hairGrade,
        laceDetails: p.laceDetails,
        hairlineDetails: p.hairlineDetails,
        longevityEstimate: p.longevityEstimate,
        careInstructions: p.careInstructions,
        isFeatured: p.isFeatured,
        isBestseller: p.isBestseller,
      },
      create: {
        name: p.name,
        slug: p.slug,
        subtitle: p.subtitle,
        description: p.description,
        categoryId,
        hairOrigin: p.hairOrigin,
        hairGrade: p.hairGrade,
        laceDetails: p.laceDetails,
        hairlineDetails: p.hairlineDetails,
        longevityEstimate: p.longevityEstimate,
        careInstructions: p.careInstructions,
        isFeatured: p.isFeatured,
        isBestseller: p.isBestseller,
      },
    });
    productMap.set(p.slug, product.id);

    await prisma.productImage.deleteMany({ where: { productId: product.id } });
    for (let i = 0; i < p.images.length; i++) {
      await prisma.productImage.create({
        data: {
          productId: product.id,
          url: p.images[i].url,
          altText: p.images[i].altText,
          sortOrder: i,
        },
      });
    }

    for (const v of p.variants) {
      const saved = await prisma.productVariant.upsert({
        where: { sku: v.sku },
        update: {
          lengthInches: v.lengthInches,
          texture: v.texture,
          colour: v.colour,
          colourHex: v.colourHex,
          density: v.density,
          laceType: v.laceType,
          capSize: v.capSize,
          priceMinor: v.priceMinor,
          compareAtPriceMinor: v.compareAtPriceMinor,
          stockQty: v.stockQty,
          weightGrams: v.weightGrams,
          fulfillmentType: v.fulfillmentType,
          processingDays: v.processingDays,
          isActive: true,
        },
        create: {
          productId: product.id,
          sku: v.sku,
          lengthInches: v.lengthInches,
          texture: v.texture,
          colour: v.colour,
          colourHex: v.colourHex,
          density: v.density,
          laceType: v.laceType,
          capSize: v.capSize,
          priceMinor: v.priceMinor,
          compareAtPriceMinor: v.compareAtPriceMinor,
          stockQty: v.stockQty,
          weightGrams: v.weightGrams,
          fulfillmentType: v.fulfillmentType,
          processingDays: v.processingDays,
          isActive: true,
        },
      });
      variantMap.set(v.sku, {
        id: saved.id,
        priceMinor: saved.priceMinor,
        productName: p.name,
        slug: p.slug,
        imageUrl: p.images[0].url,
        summary: `${v.lengthInches}" · ${v.texture} · ${v.colour} · ${v.density} · ${v.capSize}`,
      });
    }
  }

  // 5. Promo Coupons
  const coupons = [
    {
      code: "WELCOME10",
      description: "10% off your first international LUXE TRESSES order.",
      type: DiscountType.PERCENTAGE,
      value: 10,
      minOrderMinor: 20000,
      maxUses: 500,
      isActive: true,
    },
    {
      code: "ATELIER50",
      description: "$50 off orders over $450 (base USD equivalent).",
      type: DiscountType.FIXED_BASE,
      value: 5000,
      minOrderMinor: 45000,
      maxUses: 150,
      isActive: true,
    },
  ];
  for (const cp of coupons) {
    await prisma.coupon.upsert({
      where: { code: cp.code },
      update: cp,
      create: cp,
    });
  }

  // 6. Demo Users (Admin + 3 Customers)
  const adminPasswordHash = await bcrypt.hash("AdminLuxe2026!", 10);
  const customerPasswordHash = await bcrypt.hash("CustomerLuxe2026!", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@luxetresses.com" },
    update: { role: UserRole.ADMIN, fullName: "Nadia Okafor" },
    create: {
      email: "admin@luxetresses.com",
      passwordHash: adminPasswordHash,
      fullName: "Nadia Okafor",
      phone: "+44 20 7946 0821",
      role: UserRole.ADMIN,
    },
  });

  const c1 = await prisma.user.upsert({
    where: { email: "amara.cole@example.com" },
    update: {},
    create: {
      email: "amara.cole@example.com",
      passwordHash: customerPasswordHash,
      fullName: "Amara Cole",
      phone: "+44 7700 900412",
      role: UserRole.CUSTOMER,
    },
  });

  const c2 = await prisma.user.upsert({
    where: { email: "maya.bennett@example.com" },
    update: {},
    create: {
      email: "maya.bennett@example.com",
      passwordHash: customerPasswordHash,
      fullName: "Maya Bennett",
      phone: "+1 310 555 0194",
      role: UserRole.CUSTOMER,
    },
  });

  const c3 = await prisma.user.upsert({
    where: { email: "tolu.adebayo@example.com" },
    update: {},
    create: {
      email: "tolu.adebayo@example.com",
      passwordHash: customerPasswordHash,
      fullName: "Tolu Adebayo",
      phone: "+234 803 555 0148",
      role: UserRole.CUSTOMER,
    },
  });

  // Saved addresses
  const c1Addrs = await prisma.address.findMany({ where: { userId: c1.id } });
  if (c1Addrs.length === 0) {
    await prisma.address.create({
      data: {
        userId: c1.id,
        label: "London Studio",
        fullName: "Amara Cole",
        phone: "+44 7700 900412",
        line1: "42 Marylebone High Street",
        line2: "Apt 4B",
        city: "London",
        postalCode: "W1U 4PP",
        countryCode: "GB",
        isDefault: true,
      },
    });
  }

  // 7. Sample Verified Reviews
  const reviewSeeds = [
    {
      productSlug: "amara-raw-deep-curl",
      userId: c1.id,
      rating: 5,
      title: "The lace literally disappears on camera",
      comment: "Ordered the 20\" 180% to London and it arrived in 3 days with duties covered. The curl definition after one co-wash is unmatched.",
      isVerifiedPurchase: true,
      status: ReviewStatus.APPROVED,
    },
    {
      productSlug: "amara-raw-deep-curl",
      userId: c2.id,
      rating: 5,
      title: "Zero tangling even in humidity",
      comment: "Wore this throughout a week in Miami. Softest raw curly unit I have ever owned and the medium cap fits securely without glue.",
      isVerifiedPurchase: true,
      status: ReviewStatus.APPROVED,
    },
    {
      productSlug: "celeste-brazilian-body-wave",
      userId: c3.id,
      rating: 5,
      title: "Full from root to ends",
      comment: "Shipped to Lagos smoothly with full DHL tracking. Replaced all the back-and-forth DM ordering I used to deal with.",
      isVerifiedPurchase: true,
      status: ReviewStatus.APPROVED,
    },
    {
      productSlug: "soleil-honey-blonde-wave",
      userId: c2.id,
      rating: 4,
      title: "Gorgeous honey tone, silky ends",
      comment: "Colour matches the description closely—dimensional without looking brassy. Just needed a few minutes of hot comb work on arrival.",
      isVerifiedPurchase: true,
      status: ReviewStatus.APPROVED,
    },
    {
      productSlug: "noemi-parisian-blunt-bob",
      userId: c1.id,
      rating: 5,
      title: "Razor sharp cut out of the satin bag",
      comment: "My go-to workweek unit. Takes two minutes to style and looks freshly cut every single morning.",
      isVerifiedPurchase: true,
      status: ReviewStatus.PENDING,
    },
  ];

  for (const rev of reviewSeeds) {
    const productId = productMap.get(rev.productSlug)!;
    await prisma.review.upsert({
      where: { productId_userId: { productId, userId: rev.userId } },
      update: { rating: rev.rating, title: rev.title, comment: rev.comment, status: rev.status },
      create: {
        productId,
        userId: rev.userId,
        rating: rev.rating,
        title: rev.title,
        comment: rev.comment,
        isVerifiedPurchase: rev.isVerifiedPurchase,
        status: rev.status,
      },
    });
  }

  // 8. Seed Sample Orders across Currencies, Countries & Fulfillment Statuses
  const orderSeeds = [
    {
      orderNumber: "LT-2026-1001",
      userId: c1.id,
      email: c1.email,
      customerName: c1.fullName,
      customerPhone: c1.phone!,
      currencyCode: "GBP",
      exchangeRate: 0.79,
      country: "GB",
      city: "London",
      line1: "42 Marylebone High Street",
      postalCode: "W1U 4PP",
      dutyMode: DutyMode.DDP,
      shippingMethodLabel: "Priority Air (Duties Included)",
      shippingRateKey: "United Kingdom:Priority Air (Duties Included)",
      baseShippingMinor: 0,
      carrier: "DHL Express",
      trackingNumber: "DHL884120934GB",
      trackingUrl: "https://www.dhl.com/en/express/tracking.html?AWB=DHL884120934GB",
      paymentStatus: PaymentStatus.PAID,
      fulfillmentStatus: FulfillmentStatus.DELIVERED,
      daysAgo: 18,
      sku: "LT-AMR-20-180-M",
      qty: 1,
    },
    {
      orderNumber: "LT-2026-1002",
      userId: c2.id,
      email: c2.email,
      customerName: c2.fullName,
      customerPhone: c2.phone!,
      currencyCode: "USD",
      exchangeRate: 1.0,
      country: "US",
      city: "Los Angeles",
      line1: "8412 Melrose Place",
      postalCode: "90069",
      dutyMode: DutyMode.DDP,
      shippingMethodLabel: "Express Courier (Duties Included)",
      shippingRateKey: "United States & Canada:Express Courier (Duties Included)",
      baseShippingMinor: 0,
      carrier: "DHL Express",
      trackingNumber: "DHL912044510US",
      trackingUrl: "https://www.dhl.com/en/express/tracking.html?AWB=DHL912044510US",
      paymentStatus: PaymentStatus.PAID,
      fulfillmentStatus: FulfillmentStatus.SHIPPED,
      daysAgo: 5,
      sku: "LT-SOL-22-180-M",
      qty: 1,
    },
    {
      orderNumber: "LT-2026-1003",
      userId: c3.id,
      email: c3.email,
      customerName: c3.fullName,
      customerPhone: c3.phone!,
      currencyCode: "NGN",
      exchangeRate: 1580,
      country: "NG",
      city: "Lagos",
      line1: "14 Adeola Odeku Street, Victoria Island",
      postalCode: "101241",
      dutyMode: DutyMode.DDU,
      shippingMethodLabel: "International Priority Air",
      shippingRateKey: "Nigeria & West Africa:International Priority Air",
      baseShippingMinor: 2800,
      carrier: "DHL Express",
      trackingNumber: null,
      trackingUrl: null,
      paymentStatus: PaymentStatus.PAID,
      fulfillmentStatus: FulfillmentStatus.QUALITY_CHECK,
      daysAgo: 2,
      sku: "LT-CEL-22-180-M",
      qty: 1,
    },
    {
      orderNumber: "LT-2026-1004",
      userId: c1.id,
      email: c1.email,
      customerName: c1.fullName,
      customerPhone: c1.phone!,
      currencyCode: "EUR",
      exchangeRate: 0.92,
      country: "FR",
      city: "Paris",
      line1: "28 Rue du Faubourg Saint-Honoré",
      postalCode: "75008",
      dutyMode: DutyMode.DDP,
      shippingMethodLabel: "DHL Express EU (Duties Included)",
      shippingRateKey: "European Union:DHL Express EU (Duties Included)",
      baseShippingMinor: 2400,
      carrier: "DHL Express",
      trackingNumber: null,
      trackingUrl: null,
      paymentStatus: PaymentStatus.PAID,
      fulfillmentStatus: FulfillmentStatus.PROCESSING,
      daysAgo: 1,
      sku: "LT-NOE-12-180-M",
      qty: 1,
    },
    {
      orderNumber: "LT-2026-1005",
      userId: c2.id,
      email: c2.email,
      customerName: c2.fullName,
      customerPhone: c2.phone!,
      currencyCode: "CAD",
      exchangeRate: 1.38,
      country: "CA",
      city: "Toronto",
      line1: "110 Bloor Street West",
      postalCode: "M5S 2W7",
      dutyMode: DutyMode.DDP,
      shippingMethodLabel: "Express Courier (Duties Included)",
      shippingRateKey: "United States & Canada:Express Courier (Duties Included)",
      baseShippingMinor: 0,
      carrier: "DHL Express",
      trackingNumber: "DHL770291404CA",
      trackingUrl: "https://www.dhl.com/en/express/tracking.html?AWB=DHL770291404CA",
      paymentStatus: PaymentStatus.PAID,
      fulfillmentStatus: FulfillmentStatus.DELIVERED,
      daysAgo: 12,
      sku: "LT-SOR-22-180-M",
      qty: 1,
    },
    {
      orderNumber: "LT-2026-1006",
      userId: null,
      email: "chloe.martin@example.com",
      customerName: "Chloe Martin",
      customerPhone: "+61 412 555 013",
      currencyCode: "AUD",
      exchangeRate: 1.52,
      country: "AU",
      city: "Sydney",
      line1: "72 Crown Street, Surry Hills",
      postalCode: "2010",
      dutyMode: DutyMode.DDU,
      shippingMethodLabel: "Global Tracked Courier",
      shippingRateKey: "Rest of World:Global Tracked Courier",
      baseShippingMinor: 3200,
      carrier: "DHL Express",
      trackingNumber: null,
      trackingUrl: null,
      paymentStatus: PaymentStatus.PAID,
      fulfillmentStatus: FulfillmentStatus.PAID,
      daysAgo: 0,
      sku: "LT-VES-20-180-M",
      qty: 1,
    },
  ];

  for (const o of orderSeeds) {
    const existing = await prisma.order.findUnique({ where: { orderNumber: o.orderNumber } });
    if (existing) continue;

    const v = variantMap.get(o.sku)!;
    const baseSub = v.priceMinor * o.qty;
    const baseTotal = baseSub + o.baseShippingMinor;
    const digits = o.currencyCode === "NGN" ? 0 : 2;
    const scale = digits === 0 ? 1 / 100 : 1;
    const chargedUnit = Math.round(v.priceMinor * o.exchangeRate * scale);
    const chargedSub = chargedUnit * o.qty;
    const chargedShip = Math.round(o.baseShippingMinor * o.exchangeRate * scale);
    const chargedTotal = chargedSub + chargedShip;
    const createdAt = new Date(Date.now() - o.daysAgo * 86400_000);
    const addr = {
      fullName: o.customerName,
      phone: o.customerPhone,
      line1: o.line1,
      city: o.city,
      postalCode: o.postalCode,
      countryCode: o.country,
    };

    const created = await prisma.order.create({
      data: {
        orderNumber: o.orderNumber,
        userId: o.userId,
        email: o.email,
        customerName: o.customerName,
        customerPhone: o.customerPhone,
        currencyCode: o.currencyCode,
        exchangeRate: o.exchangeRate,
        baseSubtotalMinor: baseSub,
        baseShippingMinor: o.baseShippingMinor,
        baseTotalMinor: baseTotal,
        chargedSubtotalMinor: chargedSub,
        chargedShippingMinor: chargedShip,
        chargedTotalMinor: chargedTotal,
        shippingAddressJson: addr,
        billingAddressJson: addr,
        shippingRateId: rateLookup[o.shippingRateKey] ?? null,
        shippingMethodLabel: o.shippingMethodLabel,
        carrier: o.carrier,
        dutyMode: o.dutyMode,
        estimatedDeliveryWindow: "3–5 business days",
        trackingNumber: o.trackingNumber,
        trackingUrl: o.trackingUrl,
        paymentProvider: "stripe_sim",
        paymentReference: `sim_${o.orderNumber.toLowerCase()}`,
        paymentStatus: o.paymentStatus,
        fulfillmentStatus: o.fulfillmentStatus,
        hygienePolicyAccepted: true,
        createdAt,
        items: {
          create: {
            variantId: v.id,
            productName: v.productName,
            productSlug: v.slug,
            imageUrl: v.imageUrl,
            sku: o.sku,
            variantSummary: v.summary,
            quantity: o.qty,
            unitPriceBaseMinor: v.priceMinor,
            unitPriceChargedMinor: chargedUnit,
            lineTotalBaseMinor: baseSub,
            lineTotalChargedMinor: chargedSub,
          },
        },
        statusEvents: {
          create: [
            {
              status: "PAID",
              title: "Payment confirmed",
              note: "Verified payment captured via checkout.",
              createdAt,
            },
            ...(o.fulfillmentStatus !== FulfillmentStatus.PAID
              ? [
                  {
                    status: o.fulfillmentStatus,
                    title:
                      o.fulfillmentStatus === FulfillmentStatus.DELIVERED
                        ? "Delivered"
                        : o.fulfillmentStatus === FulfillmentStatus.SHIPPED
                          ? `Dispatched via ${o.carrier}`
                          : o.fulfillmentStatus === FulfillmentStatus.QUALITY_CHECK
                            ? "Atelier quality inspection"
                            : "Preparing order",
                    note: o.trackingNumber ? `Tracking: ${o.trackingNumber}` : "Handled by finishing studio.",
                    actorId: admin.id,
                    createdAt: new Date(createdAt.getTime() + 3600_000 * 12),
                  },
                ]
              : []),
          ],
        },
      },
    });

    if (created.orderNumber === "LT-2026-1001") {
      await prisma.auditLog.create({
        data: {
          actorId: admin.id,
          action: "SEED_INIT",
          entityType: "SYSTEM",
          entityId: "luxe-tresses",
          summary: "Initial catalogue, currencies, shipping zones, and demo orders seeded.",
        },
      });
    }
  }

  console.log("Seed complete.");
  console.log("Demo Admin:    admin@luxetresses.com / AdminLuxe2026!");
  console.log("Demo Customer: amara.cole@example.com / CustomerLuxe2026!");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

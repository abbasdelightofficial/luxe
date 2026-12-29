import { z } from "zod";

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(100),
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Enter your password"),
});

export const addressSchema = z.object({
  fullName: z.string().trim().min(2, "Recipient name is required").max(100),
  phone: z.string().trim().min(6, "International phone number is required").max(30),
  line1: z.string().trim().min(3, "Street address is required").max(160),
  line2: z.string().trim().max(160).optional().or(z.literal("")),
  city: z.string().trim().min(2, "City is required").max(80),
  state: z.string().trim().max(80).optional().or(z.literal("")),
  postalCode: z.string().trim().min(2, "Postal / ZIP code is required").max(24),
  countryCode: z.string().trim().length(2, "Select a destination country").toUpperCase(),
});

export const checkoutSchema = z.object({
  email: z.string().trim().email("Valid email address required").toLowerCase(),
  shippingAddress: addressSchema,
  billingSameAsShipping: z.boolean().default(true),
  billingAddress: addressSchema.optional(),
  shippingRateId: z.string().min(1, "Select a shipping option"),
  couponCode: z.string().trim().max(40).optional().or(z.literal("")),
  customerNote: z.string().trim().max(500).optional().or(z.literal("")),
  hygienePolicyAccepted: z.literal(true, {
    message: "Please confirm the hygiene & return policy before placing your order.",
  }),
});

export const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(3, "Add a short headline").max(100),
  comment: z.string().trim().min(10, "Share a few words about quality & fit").max(1200),
});

export const productCreateSchema = z.object({
  name: z.string().trim().min(3).max(120),
  slug: z.string().trim().min(2).max(140).optional(),
  subtitle: z.string().trim().min(5).max(200),
  description: z.string().trim().min(10).max(3000),
  categoryId: z.string().min(1),
  hairOrigin: z.string().trim().min(2).max(120),
  hairGrade: z.string().trim().min(2).max(120),
  laceDetails: z.string().trim().min(2).max(160),
  hairlineDetails: z.string().trim().min(2).max(160),
  longevityEstimate: z.string().trim().min(2).max(100),
  careInstructions: z.string().trim().min(5).max(1500),
  imageUrl: z.string().trim().min(1),
  isFeatured: z.boolean().default(false),
  isBestseller: z.boolean().default(false),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).default("ACTIVE"),
  variants: z
    .array(
      z.object({
        sku: z.string().trim().min(2).max(60),
        lengthInches: z.number().int().min(6).max(44),
        texture: z.string().trim().min(2).max(50),
        colour: z.string().trim().min(2).max(50),
        colourHex: z.string().trim().default("#1E1815"),
        density: z.string().trim().min(2).max(30),
        laceType: z.string().trim().min(2).max(50),
        capSize: z.string().trim().min(1).max(30),
        priceMinor: z.number().int().min(100),
        compareAtPriceMinor: z.number().int().min(100).nullable().optional(),
        stockQty: z.number().int().min(0),
        lowStockThreshold: z.number().int().min(0).default(3),
        weightGrams: z.number().int().min(50).default(350),
        fulfillmentType: z.enum(["READY_TO_SHIP", "MADE_TO_ORDER"]).default("READY_TO_SHIP"),
        processingDays: z.number().int().min(1).max(30).default(1),
      })
    )
    .min(1, "Add at least one sellable variant"),
});


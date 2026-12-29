"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { sendTransactionalEmail } from "@/lib/email";
import { slugify } from "@/lib/utils";
import { productCreateSchema } from "@/lib/validators";
import type { FulfillmentStatus, ReviewStatus } from "@prisma/client";

export async function createProductAction(input: unknown) {
  const admin = await requireAdmin();
  const parsed = productCreateSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check product fields." };
  }

  const baseSlug = slugify(parsed.data.slug || parsed.data.name);
  const existing = await prisma.product.findUnique({ where: { slug: baseSlug } });
  const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

  const created = await prisma.product.create({
    data: {
      name: parsed.data.name,
      slug,
      subtitle: parsed.data.subtitle,
      description: parsed.data.description,
      categoryId: parsed.data.categoryId,
      hairOrigin: parsed.data.hairOrigin,
      hairGrade: parsed.data.hairGrade,
      laceDetails: parsed.data.laceDetails,
      hairlineDetails: parsed.data.hairlineDetails,
      longevityEstimate: parsed.data.longevityEstimate,
      careInstructions: parsed.data.careInstructions,
      isFeatured: parsed.data.isFeatured,
      isBestseller: parsed.data.isBestseller,
      status: parsed.data.status,
      images: {
        create: {
          url: parsed.data.imageUrl,
          altText: `${parsed.data.name} studio photo`,
          sortOrder: 0,
        },
      },
      variants: {
        create: parsed.data.variants.map((v) => ({ ...v, isActive: true })),
      },
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "PRODUCT_CREATED",
      entityType: "PRODUCT",
      entityId: created.id,
      summary: `Created product "${created.name}" with ${parsed.data.variants.length} variant(s).`,
    },
  });

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/products");
  redirect(`/admin/products/${created.id}`);
}

export async function updateProductStatusAction(productId: string, status: "ACTIVE" | "DRAFT" | "ARCHIVED") {
  const admin = await requireAdmin();
  const product = await prisma.product.update({
    where: { id: productId },
    data: { status },
  });
  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "PRODUCT_STATUS",
      entityType: "PRODUCT",
      entityId: productId,
      summary: `Changed "${product.name}" status to ${status}.`,
    },
  });
  revalidatePath("/shop");
  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${productId}`);
  return { ok: true };
}

export async function updateVariantStockAction(variantId: string, stockQty: number, priceMinor?: number) {
  const admin = await requireAdmin();
  const safeStock = Math.max(0, Math.floor(stockQty));
  const data: { stockQty: number; priceMinor?: number } = { stockQty: safeStock };
  if (typeof priceMinor === "number" && priceMinor >= 100) {
    data.priceMinor = Math.round(priceMinor);
  }

  const updated = await prisma.productVariant.update({
    where: { id: variantId },
    data,
    include: { product: { select: { name: true } } },
  });

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "VARIANT_UPDATED",
      entityType: "VARIANT",
      entityId: variantId,
      summary: `Updated ${updated.sku} (${updated.product.name}) → stock: ${safeStock}${data.priceMinor ? `, price: $${(data.priceMinor / 100).toFixed(2)}` : ""}.`,
    },
  });

  revalidatePath("/shop");
  revalidatePath("/admin/inventory");
  revalidatePath("/admin/products");
  return { ok: true };
}

export async function updateOrderFulfillmentAction(params: {
  orderId: string;
  fulfillmentStatus: FulfillmentStatus;
  carrier?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  internalNote?: string;
  restockIfCancelled?: boolean;
}) {
  const admin = await requireAdmin();

  const order = await prisma.order.findUnique({
    where: { id: params.orderId },
    include: { items: true },
  });
  if (!order) return { error: "Order not found." };

  const shouldRefund = params.fulfillmentStatus === "REFUNDED";
  const shouldCancel = params.fulfillmentStatus === "CANCELLED";

  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: order.id },
      data: {
        fulfillmentStatus: params.fulfillmentStatus,
        paymentStatus: shouldRefund ? "REFUNDED" : order.paymentStatus,
        carrier: params.carrier ?? order.carrier,
        trackingNumber: params.trackingNumber !== undefined ? params.trackingNumber || null : order.trackingNumber,
        trackingUrl: params.trackingUrl !== undefined ? params.trackingUrl || null : order.trackingUrl,
        internalNote: params.internalNote !== undefined ? params.internalNote || null : order.internalNote,
      },
    });

    if ((shouldCancel || shouldRefund) && params.restockIfCancelled && order.fulfillmentStatus !== "CANCELLED" && order.fulfillmentStatus !== "REFUNDED") {
      for (const item of order.items) {
        if (item.variantId) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stockQty: { increment: item.quantity } },
          });
        }
      }
    }

    const titleMap: Record<FulfillmentStatus, string> = {
      AWAITING_PAYMENT: "Awaiting payment",
      PAID: "Payment confirmed",
      PROCESSING: "Preparing order in studio",
      QUALITY_CHECK: "Quality inspection in progress",
      SHIPPED: `Dispatched via ${params.carrier || order.carrier || "courier"}`,
      DELIVERED: "Order delivered",
      CANCELLED: "Order cancelled",
      REFUNDED: "Payment refunded",
    };

    await tx.orderStatusEvent.create({
      data: {
        orderId: order.id,
        status: params.fulfillmentStatus,
        title: titleMap[params.fulfillmentStatus],
        note: params.trackingNumber ? `Tracking: ${params.trackingNumber}` : params.internalNote || undefined,
        actorId: admin.id,
      },
    });

    await tx.auditLog.create({
      data: {
        actorId: admin.id,
        action: "ORDER_UPDATED",
        entityType: "ORDER",
        entityId: order.id,
        summary: `Order ${order.orderNumber} → ${params.fulfillmentStatus}${params.trackingNumber ? ` (${params.trackingNumber})` : ""}.`,
      },
    });
  });

  if (params.fulfillmentStatus === "SHIPPED") {
    await sendTransactionalEmail({
      to: order.email,
      subject: `Your LUXE TRESSES order ${order.orderNumber} has shipped`,
      html: `<p>Your order <strong>${order.orderNumber}</strong> is on its way via <strong>${params.carrier || order.carrier || "DHL Express"}</strong>.${params.trackingNumber ? ` Tracking number: <strong>${params.trackingNumber}</strong>.` : ""}</p>`,
    });
  }

  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${order.id}`);
  revalidatePath("/account/orders");
  revalidatePath("/track-order");
  return { ok: true };
}

export async function updateCurrencyRateAction(code: string, rateFromBase: number, isActive: boolean) {
  const admin = await requireAdmin();
  if (rateFromBase <= 0 || !Number.isFinite(rateFromBase)) {
    return { error: "Exchange rate must be greater than zero." };
  }
  await prisma.currencyRate.update({
    where: { code },
    data: { rateFromBase, isActive },
  });
  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "CURRENCY_UPDATED",
      entityType: "CURRENCY",
      entityId: code,
      summary: `Set ${code} rate to ${rateFromBase} (active: ${isActive}).`,
    },
  });
  revalidatePath("/", "layout");
  revalidatePath("/admin/currencies");
  return { ok: true };
}

export async function updateShippingRateAction(params: {
  id: string;
  basePriceMinor: number;
  freeOverBaseMinor: number | null;
  dutyMode: "DDP" | "DDU";
  minBusinessDays: number;
  maxBusinessDays: number;
  isActive: boolean;
}) {
  const admin = await requireAdmin();
  await prisma.shippingRate.update({
    where: { id: params.id },
    data: {
      basePriceMinor: Math.max(0, Math.round(params.basePriceMinor)),
      freeOverBaseMinor: params.freeOverBaseMinor !== null ? Math.max(0, Math.round(params.freeOverBaseMinor)) : null,
      dutyMode: params.dutyMode,
      minBusinessDays: Math.max(1, params.minBusinessDays),
      maxBusinessDays: Math.max(params.minBusinessDays, params.maxBusinessDays),
      isActive: params.isActive,
    },
  });
  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "SHIPPING_UPDATED",
      entityType: "SHIPPING_RATE",
      entityId: params.id,
      summary: `Updated shipping rate ${params.id} (${params.dutyMode}, base $${(params.basePriceMinor / 100).toFixed(2)}).`,
    },
  });
  revalidatePath("/admin/shipping");
  revalidatePath("/checkout");
  return { ok: true };
}

export async function moderateReviewAction(reviewId: string, status: ReviewStatus) {
  const admin = await requireAdmin();
  await prisma.review.update({
    where: { id: reviewId },
    data: { status },
  });
  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "REVIEW_MODERATED",
      entityType: "REVIEW",
      entityId: reviewId,
      summary: `Set review ${reviewId} status to ${status}.`,
    },
  });
  revalidatePath("/admin/reviews");
  revalidatePath("/products/[slug]", "page");
  return { ok: true };
}

export async function updateCustomerNotesAction(userId: string, notes: string) {
  const admin = await requireAdmin();
  await prisma.user.update({
    where: { id: userId },
    data: { notes: notes.trim() || null },
  });
  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "CUSTOMER_NOTE",
      entityType: "USER",
      entityId: userId,
      summary: `Updated internal CRM note for customer ${userId}.`,
    },
  });
  revalidatePath(`/admin/customers/${userId}`);
  return { ok: true };
}

export async function createCouponAction(params: {
  code: string;
  description: string;
  type: "PERCENTAGE" | "FIXED_BASE";
  value: number;
  minOrderMinor: number;
  maxUses: number | null;
}) {
  const admin = await requireAdmin();
  const code = params.code.trim().toUpperCase();
  if (!code || code.length < 3) return { error: "Code must be at least 3 characters." };

  await prisma.coupon.create({
    data: {
      code,
      description: params.description.trim(),
      type: params.type,
      value: Math.max(1, Math.round(params.value)),
      minOrderMinor: Math.max(0, Math.round(params.minOrderMinor)),
      maxUses: params.maxUses && params.maxUses > 0 ? Math.round(params.maxUses) : null,
      isActive: true,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "COUPON_CREATED",
      entityType: "COUPON",
      entityId: code,
      summary: `Created coupon ${code} (${params.type}: ${params.value}).`,
    },
  });
  revalidatePath("/admin/coupons");
  return { ok: true };
}

export async function toggleCouponAction(id: string, isActive: boolean) {
  await requireAdmin();
  await prisma.coupon.update({ where: { id }, data: { isActive } });
  revalidatePath("/admin/coupons");
  return { ok: true };
}


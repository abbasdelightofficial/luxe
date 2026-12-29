"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CURRENCY_COOKIE_NAME } from "@/lib/currency";
import {
  createSession,
  destroySession,
  getCurrentUser,
  getOrCreateGuestCartId,
  hashPassword,
  mergeGuestCartIntoUser,
  verifyPassword,
} from "@/lib/auth";
import { addressSchema, loginSchema, registerSchema, reviewSchema } from "@/lib/validators";

export async function setCurrencyAction(code: string) {
  const clean = code.trim().toUpperCase();
  const valid = await prisma.currencyRate.findUnique({ where: { code: clean } });
  if (!valid || !valid.isActive) return { error: "Currency unavailable" };

  const cookieStore = await cookies();
  cookieStore.set(CURRENCY_COOKIE_NAME, clean, {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function addToCartAction(variantId: string, quantity = 1) {
  const qty = Math.max(1, Math.min(10, Math.floor(quantity)));
  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
    select: { id: true, stockQty: true, isActive: true, product: { select: { name: true, status: true } } },
  });
  if (!variant || !variant.isActive || variant.product.status !== "ACTIVE") {
    return { error: "This configuration is currently unavailable." };
  }
  if (variant.stockQty < 1) {
    return { error: "This configuration is currently out of stock." };
  }

  const user = await getCurrentUser();
  let cart;
  if (user) {
    cart = await prisma.cart.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id },
    });
  } else {
    const guestId = await getOrCreateGuestCartId();
    cart = await prisma.cart.upsert({
      where: { guestId },
      update: {},
      create: { guestId },
    });
  }

  const existing = await prisma.cartItem.findUnique({
    where: { cartId_variantId: { cartId: cart.id, variantId: variant.id } },
  });

  const nextQty = Math.min(variant.stockQty, (existing?.quantity ?? 0) + qty);
  await prisma.cartItem.upsert({
    where: { cartId_variantId: { cartId: cart.id, variantId: variant.id } },
    update: { quantity: nextQty },
    create: { cartId: cart.id, variantId: variant.id, quantity: nextQty },
  });

  revalidatePath("/", "layout");
  return { ok: true, quantity: nextQty, capped: nextQty < (existing?.quantity ?? 0) + qty };
}

export async function updateCartItemAction(cartItemId: string, quantity: number) {
  const user = await getCurrentUser();
  const cookieStore = await cookies();
  const guestId = cookieStore.get("luxe_guest_cart")?.value;

  const item = await prisma.cartItem.findUnique({
    where: { id: cartItemId },
    include: { cart: true, variant: { select: { stockQty: true } } },
  });
  if (!item) return { error: "Item not found" };

  const ownsCart =
    (user && item.cart.userId === user.id) ||
    (!user && guestId && item.cart.guestId === guestId);
  if (!ownsCart) return { error: "Unauthorized" };

  if (quantity <= 0) {
    await prisma.cartItem.delete({ where: { id: cartItemId } });
  } else {
    const capped = Math.min(item.variant.stockQty, Math.max(1, Math.floor(quantity)));
    await prisma.cartItem.update({
      where: { id: cartItemId },
      data: { quantity: capped },
    });
  }

  revalidatePath("/", "layout");
  return { ok: true };
}

export async function removeCartItemAction(cartItemId: string) {
  return updateCartItemAction(cartItemId, 0);
}

export async function toggleWishlistAction(productId: string) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "SIGN_IN_REQUIRED" };
  }

  const existing = await prisma.wishlistItem.findUnique({
    where: { userId_productId: { userId: user.id, productId } },
  });
  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
    revalidatePath("/", "layout");
    return { ok: true, saved: false };
  }

  await prisma.wishlistItem.create({
    data: { userId: user.id, productId },
  });
  revalidatePath("/", "layout");
  return { ok: true, saved: true };
}

export async function registerAction(_prev: unknown, formData: FormData) {
  const parsed = registerSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check your details." };
  }

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) {
    return { error: "An account with that email already exists. Please sign in." };
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const user = await prisma.user.create({
    data: {
      fullName: parsed.data.fullName,
      email: parsed.data.email,
      phone: parsed.data.phone || null,
      passwordHash,
      role: "CUSTOMER",
    },
  });

  await createSession(user.id);
  await mergeGuestCartIntoUser(user.id);
  const next = String(formData.get("next") || "");
  if (next.startsWith("/") && !next.startsWith("//")) {
    redirect(next);
  }
  redirect("/account");
}

export async function loginAction(_prev: unknown, formData: FormData) {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid login details." };
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!user) {
    return { error: "Incorrect email or password." };
  }

  const valid = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!valid) {
    return { error: "Incorrect email or password." };
  }

  await createSession(user.id);
  await mergeGuestCartIntoUser(user.id);

  const next = String(formData.get("next") || "");
  if (next.startsWith("/") && !next.startsWith("//")) {
    redirect(next);
  }
  redirect(user.role === "ADMIN" ? "/admin" : "/account");
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}

export async function saveAddressAction(_prev: unknown, formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in first." };

  const parsed = addressSchema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
    line1: formData.get("line1"),
    line2: formData.get("line2"),
    city: formData.get("city"),
    state: formData.get("state"),
    postalCode: formData.get("postalCode"),
    countryCode: formData.get("countryCode"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid address." };
  }

  const label = String(formData.get("label") || "Home").trim().slice(0, 40);
  const count = await prisma.address.count({ where: { userId: user.id } });
  await prisma.address.create({
    data: {
      userId: user.id,
      label,
      ...parsed.data,
      line2: parsed.data.line2 || null,
      state: parsed.data.state || null,
      isDefault: count === 0,
    },
  });

  revalidatePath("/account/addresses");
  return { ok: true };
}

export async function deleteAddressAction(addressId: string) {
  const user = await getCurrentUser();
  if (!user) return { error: "Unauthorized" };
  await prisma.address.deleteMany({ where: { id: addressId, userId: user.id } });
  revalidatePath("/account/addresses");
  return { ok: true };
}

export async function submitReviewAction(_prev: unknown, formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in to leave a review." };

  const parsed = reviewSchema.safeParse({
    productId: formData.get("productId"),
    rating: Number(formData.get("rating")),
    title: formData.get("title"),
    comment: formData.get("comment"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check your review details." };
  }

  // Verified purchase check: delivered order containing any variant of this product
  const deliveredOrder = await prisma.order.findFirst({
    where: {
      userId: user.id,
      fulfillmentStatus: "DELIVERED",
      items: {
        some: {
          variant: { productId: parsed.data.productId },
        },
      },
    },
  });

  await prisma.review.upsert({
    where: { productId_userId: { productId: parsed.data.productId, userId: user.id } },
    update: {
      rating: parsed.data.rating,
      title: parsed.data.title,
      comment: parsed.data.comment,
      isVerifiedPurchase: Boolean(deliveredOrder),
      status: "PENDING",
    },
    create: {
      productId: parsed.data.productId,
      userId: user.id,
      rating: parsed.data.rating,
      title: parsed.data.title,
      comment: parsed.data.comment,
      isVerifiedPurchase: Boolean(deliveredOrder),
      status: "PENDING",
    },
  });

  revalidatePath("/products/[slug]", "page");
  revalidatePath("/admin/reviews");
  return { ok: true, message: "Thank you. Your review has been submitted for studio moderation." };
}

export async function previewCouponAction(code: string) {
  const clean = code.trim().toUpperCase();
  if (!clean) return { coupon: null, error: null };
  const coupon = await prisma.coupon.findUnique({ where: { code: clean } });
  if (!coupon || !coupon.isActive) {
    return { coupon: null, error: "Promo code not found or inactive." };
  }
  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    return { coupon: null, error: "Promo code has expired." };
  }
  if (coupon.maxUses !== null && coupon.usesCount >= coupon.maxUses) {
    return { coupon: null, error: "Promo code has reached its redemption limit." };
  }
  return {
    coupon: {
      code: coupon.code,
      description: coupon.description,
      type: coupon.type,
      value: coupon.value,
      minOrderMinor: coupon.minOrderMinor,
    },
    error: null,
  };
}


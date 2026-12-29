import crypto from "node:crypto";
import Stripe from "stripe";

export interface PaymentIntentResult {
  provider: "stripe" | "stripe_sim";
  reference: string;
  redirectUrl: string;
}

export function isLiveStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY.startsWith("sk_"));
}

export function getStripeClient(): Stripe | null {
  if (!isLiveStripeConfigured()) return null;
  return new Stripe(process.env.STRIPE_SECRET_KEY!);
}

export function signSimulatedWebhook(payload: string): string {
  const secret = process.env.STRIPE_WEBHOOK_SECRET || process.env.AUTH_SECRET || "luxe-sim-webhook";
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

export function verifySimulatedWebhook(payload: string, signature: string): boolean {
  const expected = signSimulatedWebhook(payload);
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  } catch {
    return false;
  }
}

export async function createPaymentSession(params: {
  orderId: string;
  orderNumber: string;
  email: string;
  currencyCode: string;
  chargedTotalMinor: number;
  lineItems: Array<{ name: string; unitAmountMinor: number; quantity: number }>;
  appUrl: string;
}): Promise<PaymentIntentResult> {
  const stripe = getStripeClient();

  if (stripe) {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: params.email,
      metadata: {
        orderId: params.orderId,
        orderNumber: params.orderNumber,
      },
      line_items: params.lineItems.map((li) => ({
        quantity: li.quantity,
        price_data: {
          currency: params.currencyCode.toLowerCase(),
          unit_amount: li.unitAmountMinor,
          product_data: { name: li.name },
        },
      })),
      success_url: `${params.appUrl}/checkout/success?order=${encodeURIComponent(params.orderNumber)}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${params.appUrl}/checkout?cancelled=1`,
    });

    return {
      provider: "stripe",
      reference: session.id,
      redirectUrl: session.url!,
    };
  }

  // Simulated signed payment reference for local portfolio demos (zero card data touches our server)
  const simRef = `sim_pi_${crypto.randomBytes(8).toString("hex")}`;
  return {
    provider: "stripe_sim",
    reference: simRef,
    redirectUrl: `${params.appUrl}/checkout/success?order=${encodeURIComponent(params.orderNumber)}&sim=${encodeURIComponent(simRef)}`,
  };
}


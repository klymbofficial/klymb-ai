import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Razorpay webhooks, kept pure so they are unit-tested.
 *
 * The signature is HMAC-SHA256 of the raw request body with the webhook
 * secret (set in the Razorpay dashboard, separate from the API key secret).
 */
export function webhookSignatureValid(rawBody: string, signature: string | null, secret: string) {
  if (!signature) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}

export type WebhookAction =
  /** `inr`: Razorpay's own INR paise for a payment in another currency, when it sent one. */
  | { kind: "paid"; orderId: string; paymentId: string; inr?: number }
  | { kind: "failed"; orderId: string; paymentId: string }
  /** `refund`: the refund itself, when Razorpay sent its id and amount. */
  | { kind: "refunded"; paymentId: string; refund?: { id: string; amount: number; currency: string; at: string | null } }
  | { kind: "ignore" };

interface Payload {
  event?: string;
  payload?: {
    payment?: { entity?: { id?: string; order_id?: string; currency?: string; base_amount?: number; base_currency?: string } };
    refund?: { entity?: { id?: string; payment_id?: string; amount?: number; currency?: string; created_at?: number } };
  };
}

/** What a webhook event means for our payments table. */
export function webhookAction(body: Payload): WebhookAction {
  const payment = body.payload?.payment?.entity;
  switch (body.event) {
    case "payment.captured":
    case "order.paid":
      if (!payment?.id || !payment.order_id) return { kind: "ignore" };
      return payment.currency && payment.currency !== "INR" && payment.base_currency === "INR" && Number.isInteger(payment.base_amount)
        ? { kind: "paid", orderId: payment.order_id, paymentId: payment.id, inr: payment.base_amount }
        : { kind: "paid", orderId: payment.order_id, paymentId: payment.id };
    case "payment.failed":
      return payment?.id && payment.order_id ? { kind: "failed", orderId: payment.order_id, paymentId: payment.id } : { kind: "ignore" };
    case "refund.processed": {
      const r = body.payload?.refund?.entity;
      const paymentId = r?.payment_id ?? payment?.id;
      if (!paymentId) return { kind: "ignore" };
      if (!r?.id || !Number.isInteger(r.amount) || r.amount! <= 0) return { kind: "refunded", paymentId };
      const at = Number.isInteger(r.created_at) ? new Date(r.created_at! * 1000).toISOString() : null;
      return { kind: "refunded", paymentId, refund: { id: r.id, amount: r.amount!, currency: r.currency ?? payment?.currency ?? "INR", at } };
    }
    default:
      return { kind: "ignore" };
  }
}

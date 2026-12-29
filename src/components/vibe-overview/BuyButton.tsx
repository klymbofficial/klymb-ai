"use client";

import { metaPurchase } from "@/lib/meta-pixel";
import clsx from "clsx";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import { vibeSignIn } from "@/app/(course)/learn/vibe-code-to-production/actions";
import { Icon } from "@/components/course-app/icons";
import { formatINR } from "@/lib/format";
import { loadCheckout, type RazorpaySuccess } from "@/lib/razorpay-checkout";
import { VIBE_PRICE } from "@/lib/vibe-course";
import { OpenOutside } from "./OpenOutside";

type State = { kind: "idle" | "busy" | "paid" } | { kind: "error"; message: string };

const label = `Buy for ${formatINR(VIBE_PRICE)}`;

function SignInSubmit({ className }: { className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={clsx("hro-enroll", className)}>
      {pending ? "Opening Google…" : label}<Icon name="arrowR" size={22} stroke={2.5} />
    </button>
  );
}

/**
 * "Buy for ₹499". Signed out, it signs in with Google first and comes back
 * here; signed in, it opens Razorpay. The amount and the buyer come from the
 * server (api/vibe/order), and once the payment verifies the page reloads
 * into the course. Inside Instagram and other apps, where Google sign-in is
 * refused, it opens this page in Chrome or Safari instead.
 */
export function BuyButton({ signedIn, inApp, campaign, className }: { signedIn: boolean; inApp: boolean; campaign: string | null; className?: string }) {
  const router = useRouter();
  const [state, setState] = useState<State>({ kind: "idle" });

  if (!signedIn && inApp) return <OpenOutside className={clsx("hro-enroll", className)}>{label}<Icon name="arrowR" size={22} stroke={2.5} /></OpenOutside>;
  if (!signedIn) return <form action={vibeSignIn}><input type="hidden" name="campaign" value={campaign ?? ""} /><SignInSubmit className={className} /></form>;

  async function pay() {
    setState({ kind: "busy" });
    const fail = (message: string) => setState({ kind: "error", message });
    if (!(await loadCheckout()) || !window.Razorpay) return fail("Could not load the payment window. Check your connection and try again.");

    const res = await fetch("/api/vibe/order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ campaign }) }).catch(() => null);
    const order = await res?.json().catch(() => null);
    // Already theirs (bought in another tab, granted, All-Access): open the course.
    if (res?.status === 409 && order?.enrolled) return router.refresh();
    if (!res?.ok || !order?.order_id) return fail(order?.error ?? "Could not start the payment. Please try again.");

    const rzp = new window.Razorpay({
      key: order.key_id,
      order_id: order.order_id,
      amount: order.amount,
      currency: order.currency,
      name: "Klymb.ai",
      description: "Vibe Code to Production · 21-day course",
      prefill: order.prefill,
      theme: { color: "#83050B" },
      handler: async (r: RazorpaySuccess) => {
        const v = await fetch("/api/verify-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(r),
        }).catch(() => null);
        const out = await v?.json().catch(() => null);
        if (v?.ok && out?.ok) {
          metaPurchase(order, "Vibe Code to Production");
          setState({ kind: "paid" });
          router.refresh();
        } else fail(out?.error ?? `We could not confirm the payment. Email us with payment ID ${r.razorpay_payment_id}.`);
      },
      modal: { ondismiss: () => setState((s) => (s.kind === "busy" ? { kind: "error", message: "Payment cancelled. You can try again any time." } : s)) },
    });
    rzp.on("payment.failed", (r) => fail(r.error?.description ?? "The payment failed. No money was taken; please try again."));
    rzp.open();
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button type="button" onClick={pay} disabled={state.kind !== "idle" && state.kind !== "error"} className={clsx("hro-enroll", className)}>
        {state.kind === "busy" ? "Opening payment…" : state.kind === "paid" ? "Opening the course…" : label}<Icon name="arrowR" size={22} stroke={2.5} />
      </button>
      {state.kind === "error" && <p role="alert" className="m-0 max-w-[40ch] text-[14px] font-semibold">{state.message}</p>}
    </div>
  );
}

"use client";

import clsx from "clsx";
import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { enrollHr } from "@/app/(course)/learn/ai-for-hr/actions";
import { Icon } from "@/components/course-app/icons";

function Submit({ className }: { className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={clsx("hro-enroll", className)}>
      {pending ? "Enrolling…" : "Enroll free"}<Icon name="arrowR" size={22} stroke={2.5} />
    </button>
  );
}

/** "Enroll free": keeps the enrollment, and signs in with Google first when nobody is signed in. Works without JavaScript. */
export function EnrollButton({ className, action = enrollHr }: { className?: string; action?: () => Promise<void> }) {
  return <form action={action}><Submit className={className} /></form>;
}

/** Phones: the button follows along the bottom once the first one (#hro-cta) has scrolled away, until the last (#hro-end) shows. */
export function StickyEnroll({ action }: { action?: () => Promise<void> }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const first = document.getElementById("hro-cta");
    const last = document.getElementById("hro-end");
    if (!first || !last || !("IntersectionObserver" in window)) return;
    const seen = new Map<Element, boolean>([[first, true], [last, false]]);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) seen.set(e.target, e.isIntersecting);
      setShow(!seen.get(first) && !seen.get(last));
    });
    io.observe(first);
    io.observe(last);
    return () => io.disconnect();
  }, []);
  // Room on the right for the help button, which sits in that corner.
  return (
    <div inert={!show} className={clsx("fixed inset-x-0 bottom-0 z-50 border-t border-sd-divider bg-sd-bg py-3 pr-[96px] pl-5 pb-[max(12px,env(safe-area-inset-bottom))] transition-transform duration-300 lg:hidden", show ? "translate-y-0" : "translate-y-full")}>
      <EnrollButton action={action} className="hro-enroll-red w-full" />
    </div>
  );
}

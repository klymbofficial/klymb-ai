"use client";

import { useEffect } from "react";

/**
 * Dev only: forgets that this browser closed the company workspace tour, so the
 * tour opens again after a dev sign-in (the database side is reset in
 * ensureDevUser). Renders nothing.
 */
export function ForgetTour() {
  useEffect(() => {
    try {
      for (const key of Object.keys(window.localStorage)) if (key.startsWith("klymb.org.tour.")) window.localStorage.removeItem(key);
      window.sessionStorage.removeItem("klymb.org.tour.step");
    } catch { /* private window: nothing stored */ }
  }, []);
  return null;
}

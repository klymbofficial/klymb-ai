import { phoneFromForm } from "@/lib/sales";
import { splitPhone, type SdRole } from "@/lib/sd-offer";

/**
 * What someone just typed on /join, so the System Design form it leads to is
 * already filled in. Kept in this browser tab only (sessionStorage) and never
 * put in the link, where a phone number would reach analytics and shared URLs.
 */
export interface JoinPrefill { name: string; dial: string; phone: string; role: SdRole | "" }

const KEY = "klymb.join-prefill";

/** The join form's answers in the shape the offer form uses, or null if there is nothing to fill in. */
export function joinPrefill(input: { name: unknown; phone: unknown; status: unknown }): JoinPrefill | null {
  const name = typeof input.name === "string" ? input.name.trim().slice(0, 120) : "";
  const digits = phoneFromForm(input.phone);
  const { dial, number } = splitPhone(digits ? `+${digits}` : null);
  const role = input.status === "student" || input.status === "working" ? input.status : "";
  return name || number ? { name, dial, phone: number, role } : null;
}

export function keepJoinPrefill(input: Parameters<typeof joinPrefill>[0]) {
  const filled = joinPrefill(input);
  try { if (filled) window.sessionStorage.setItem(KEY, JSON.stringify(filled)); } catch { /* private mode: they retype it */ }
}

/** Stays after reading, so a refresh of the offer page keeps the form filled. */
export function readJoinPrefill(): JoinPrefill | null {
  try {
    const p = JSON.parse(window.sessionStorage.getItem(KEY) ?? "null") as Partial<JoinPrefill> | null;
    return p && typeof p.name === "string" && typeof p.dial === "string" && typeof p.phone === "string" ? { name: p.name, dial: p.dial, phone: p.phone, role: p.role ?? "" } : null;
  } catch {
    return null;
  }
}

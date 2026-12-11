/**
 * Phone numbers are never allowed to hold letters, on any form of the site
 * (user, 12 Dec 2026: the Claude bootcamp's phone step took "98765abc43210").
 *
 * Two halves, and every phone field needs both:
 * - In the browser, the box keeps only digits, spaces and one leading +:
 *   anything else typed or pasted is dropped at once (`keepPhoneChars`, or
 *   `phoneTyping` for a field whose value lives in state).
 * - On the server, a number whose text holds anything beyond digits, spaces,
 *   ( ) - . and one leading + is refused (`isPhoneText`), before its digits
 *   are read. Reading the digits out of "98765abc43210" is what let it through.
 */

/** Digits, spaces, ( ) - . and at most one +, at the start. */
const PHONE_TEXT = /^\+?[\d\s().-]*$/;

/** Whether this can be a typed phone number: no letters or other symbols in it. */
export function isPhoneText(value: unknown): boolean {
  if (typeof value !== "string" && typeof value !== "number") return false;
  return PHONE_TEXT.test(String(value).trim());
}

/** What a phone box keeps of what was typed or pasted: digits, spaces and a leading +. */
export function phoneTyping(value: string): string {
  return value.replace(/[^\d+ ]/g, "").replace(/(?!^)\+/g, "");
}

/**
 * For a phone `<input>`'s onChange: drops anything but digits, spaces and a
 * leading + from the box itself, keeping the caret where it was. Call it
 * first in a handler that then reads `e.target.value` into state.
 */
export function keepPhoneChars(e: { currentTarget: HTMLInputElement }) {
  const el = e.currentTarget;
  const clean = phoneTyping(el.value);
  if (clean === el.value) return;
  const caret = Math.max(0, (el.selectionStart ?? el.value.length) - (el.value.length - clean.length));
  el.value = clean;
  try {
    el.setSelectionRange(caret, caret);
  } catch {
    /* some input types have no caret: fine */
  }
}

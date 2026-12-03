/**
 * Whether the Claude bootcamp welcome asks Indian (+91) numbers for an SMS
 * code (MSG91, as on app.klymb.ai) before saving the phone.
 *
 * Off since 3 Dec (user): MSG91 refused sends with "IPBlocked", its per-IP
 * limit, so phones are saved as typed for now. Set to true to bring the code
 * step back; the widget, the server check and migration 0118
 * (phone_verified_at) are all still in place.
 */
export const PHONE_OTP_REQUIRED = false;

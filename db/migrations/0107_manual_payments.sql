-- ─────────────────────────────────────────────────────────────
--  Payments added by hand
--
--  Some buyers pay outside Razorpay (a bank transfer from abroad, PayPal,
--  UPI to the team). klymbofficial records that money from Admin › Payments,
--  which opens the course and sends the same welcome a Razorpay buyer gets.
--
--  course.payments.method: 'razorpay' for checkout orders, 'manual' for one
--    added by hand. A manual row's razorpay_order_id is a "manual-…" reference
--    made by the server, so every existing rule keyed on it (the receipt
--    claim, the unique index) keeps working; it never has a
--    razorpay_payment_id, so it can never be refunded through Razorpay.
--  course.payments.note: how and where they paid, as the admin typed it.
--  course.payments.added_by: the admin who added it.
--
--  Safe while the previous release is live: new columns with defaults only.
--
--  Idempotent: safe to run more than once.
-- ─────────────────────────────────────────────────────────────

alter table course.payments add column if not exists method text not null default 'razorpay';
alter table course.payments drop constraint if exists payments_method_check;
alter table course.payments add constraint payments_method_check
  check (method in ('razorpay', 'manual'));

alter table course.payments add column if not exists note text;
alter table course.payments drop constraint if exists payments_note_length;
alter table course.payments add constraint payments_note_length
  check (note is null or char_length(note) <= 300);

alter table course.payments add column if not exists added_by text;

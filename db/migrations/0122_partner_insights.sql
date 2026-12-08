-- ─────────────────────────────────────────────────────────────
--  Partner insights: what a creator cost, and where their link opens came from
--
--  course.partners.fee: the fixed fee paid to a creator for their posts, in
--  rupees (null when there's none). Admin › Creators & faculty sets it against
--  their sales to show cost per sale and whether the fee has paid back.
--
--  course.partner_clicks: for each open of a link, the app or site it came
--  from (read from the browser's user agent and referrer), the device, the
--  city, state and country (from the hosting's location headers; no IP is
--  kept), and whether this browser had opened the same link before.
-- ─────────────────────────────────────────────────────────────

alter table course.partners add column if not exists fee integer check (fee is null or fee >= 0);

alter table course.partner_clicks add column if not exists source text;
alter table course.partner_clicks add column if not exists device text;
alter table course.partner_clicks add column if not exists city text;
alter table course.partner_clicks add column if not exists region text;
alter table course.partner_clicks add column if not exists country text;
alter table course.partner_clicks add column if not exists repeat boolean not null default false;
